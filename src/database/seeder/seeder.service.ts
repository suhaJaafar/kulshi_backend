import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { DbTransactionService } from '../../common/services/db-transaction';
import { User } from '../../users/entities/user.entity';
import { GoogleAccount } from '../../iam/accounts/google-accounts/entities/google-account.entity';
import { KulImage } from '../../images/entities/kul-image.entity';
import { ImageOwnerType } from '../../images/enums';
import { Shop } from '../../shops/entities/shop.entity';
import { Gender } from '../../users/enums';
import * as faker from 'faker';
import { Service } from '../../services/entities/service.entity';
import { UnitsService } from '../../units/units.service';
import { Unit } from '../../units/entities/unit.entity';
import { randomImageApi, randomUserApi, unitsNames } from './contants';
import { Category } from '../../categories/entities/category.entity';
import { ImagesService } from '../../images/images.service';
import { PhoneNumber } from '../../phone-numbers/entities/phone-number.entity';
import { Bundle } from '../../bundles/entities/bundle.entity';
import { v2 as cloudinary } from 'cloudinary';
import { CategoriesService } from '../../categories/categories.service';
import { In, Repository } from 'typeorm';
import { CloudinarySearchResponse } from '../../cloudinary/interfaces/cloudinary-response';
import { Seed } from './entities/seed.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class SeederService {
  constructor(
    private readonly dbTransactionService: DbTransactionService,
    private readonly unitsService: UnitsService,
    private readonly imagesService: ImagesService,
    private readonly categoryService: CategoriesService,
    @InjectRepository(Seed) private readonly seedRepository: Repository<Seed>,
  ) {}

  async seedUsers(count: number): Promise<User[]> {
    const randomUsers: RandomUser[] = [];
    try {
      await fetch(`${randomUserApi}/?results=${count}`)
        .then((res) => res.json() as Promise<RandomUsersResponse>)
        .then((res) => randomUsers.push(...res.results));
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException(
        'Failed to fetch images for users',
      );
    }
    return await this.dbTransactionService.runInTransaction(async (runner) => {
      const users: User[] = [];
      for (let i = 0; i < randomUsers.length; i++) {
        const randomUser = randomUsers[i];

        const image = KulImage.create({
          url: randomUser.picture.large,
          ownerType: ImageOwnerType.USER,
        });

        const phoneNumber = PhoneNumber.create({
          post_code: +faker.phone.phoneNumber('###'),
          phone_number: +faker.phone.phoneNumber('0#########'),
        });
        const googleAccount = GoogleAccount.create({
          googleId: randomUser.login.md5,
          email: randomUser.email,
          emailVerified: new Date(randomUser.registered.date),
          picture: randomUser.picture.large,
        });

        const gender =
          randomUser.gender === 'male' ? Gender.MALE : Gender.FEMALE;
        const user = User.create({
          givenName: randomUser.name.first,
          familyName: randomUser.name.last,
          email: randomUser.email,
          googleAccount,
          image,
          gender,
          phoneNumber,
          seed: Seed.create({}),
        });

        users.push(user);
      }
      return await runner.manager.save(users);
    });
  }

  async deleteSeededUsers() {
    return this.dbTransactionService.runInTransaction(async (runner) => {
      const seeds = await runner.manager
        .createQueryBuilder(Seed, 'seed')
        .where('"userId" IS NOT NULL')
        .leftJoinAndSelect('seed.user', 'user')
        .getMany();
      const users = seeds.map((seed) => seed.user);
      await runner.manager.remove(users);
      return;
    });
  }

  async seedShops(count: number): Promise<Shop[]> {
    const users = await this.seedUsers(count);
    const categories = await this.categoryService
      .findAll({ limit: count })
      .then((res) => res.data);
    const { data: units } = await this.unitsService.findAll();
    return await this.dbTransactionService.runInTransaction(async (runner) => {
      const shops: Shop[] = [];

      for (let i = 0; i < users.length; i++) {
        const user = users[i];
        // Randomly pick 2 categories for each shop
        const shopCategories: Category[] = [];
        for (let j = 0; j < 2; j++) {
          const randomIndex = faker.datatype.number(categories.length - 1);
          shopCategories.push(categories[randomIndex]);
        }

        const shop = Shop.create({
          name: faker.company.companyName(),
          bio: faker.random.words(10),
          description: faker.random.words(20),
          services: [],
          user,
          images: [],
          active: faker.datatype.boolean(),
          approved: faker.datatype.boolean() ? faker.date.past() : undefined,
          openingHours: [],
          phoneNumbers: [],
          categories: shopCategories,
        });

        // Generate 3 images for each shop
        const images: KulImage[] = [];
        for (let i = 0; i < 3; i++) {
          images.push(
            KulImage.create({
              url: await this.generateImageUrl(),
              ownerType: ImageOwnerType.SHOP,
            }),
          );
        }
        shop.images = images;

        // Generate 3 services for each shop
        const services: Service[] = [];
        for (let i = 0; i < 3; i++) {
          services.push(
            Service.create({
              name: faker.random.words(3),
              summary: faker.random.words(10),
              description: faker.random.words(10),
              cost: faker.datatype.number(100),
              cover: null,
              available: faker.datatype.boolean(),
              unit: units[faker.datatype.number(units.length - 1)],
              category:
                shopCategories[
                  faker.datatype.number(shopCategories.length - 1)
                ],
              shop,
            }),
          );
        }
        shops.push(await runner.manager.save(shop));
        await runner.manager.save(services);

        // Generate a bundle for each shop
        const bundle: Bundle = Bundle.create({
          shop,
          name: faker.random.words(3),
          services,
          description: faker.random.words(10),
          price: faker.datatype.number(100),
          unit: units[0],
        });
        await runner.manager.save(bundle);
      }
      return shops;
    });
  }

  async seedUnits(): Promise<Unit[]> {
    return await this.dbTransactionService.runInTransaction(async (runner) => {
      const unitsRepo = runner.manager.getRepository(Unit);
      const seedRepo = runner.manager.getRepository(Seed);
      const preSeededUnits = await unitsRepo.find({
        where: { name: In(unitsNames) },
      });
      const unitsToAdd = unitsNames.reduce((acc, name) => {
        if (!preSeededUnits.find((u) => u.name === name)) {
          acc.push(Unit.create({ name }));
        }
        return acc;
      }, [] as Unit[]);
      if (unitsToAdd.length === 0) return [];
      const seeds = unitsToAdd.map((u) => Seed.create({ unit: u }));
      const result = await unitsRepo.save(unitsToAdd);
      await seedRepo.save(seeds);
      return result;
    });
  }

  async seedCategoryImages(): Promise<KulImage[]> {
    // Get all images in cloudinary seed folder
    const seedImagesInCloud: CloudinarySearchResponse = await cloudinary.search
      .expression('folder:seed')
      .execute();
    if (!seedImagesInCloud.total_count)
      throw new InternalServerErrorException("Can't find seed images");
    const images = seedImagesInCloud.resources;
    return await this.dbTransactionService.runInTransaction(async (runner) => {
      const imagesRepo = runner.manager.getRepository(KulImage);
      // Find all pre-seeded images
      const preSeededImages = await imagesRepo.find({
        where: {
          ownerType: ImageOwnerType.CATEGORY,
          url: In(images.map((i) => i.secure_url)),
        },
      });
      const categoryImagesToAdd: KulImage[] = images.reduce((acc, image) => {
        // If image is already pre-seeded, skip
        if (preSeededImages.find((i) => i.url === image.secure_url)) return acc;
        const imageName = image.filename
          .replace(/_[^_]*$/, '')
          .replace(/_/g, ' ');
        return acc.concat(
          KulImage.create({
            url: image.secure_url,
            ownerType: ImageOwnerType.CATEGORY,
            alt: imageName,
            keywords: imageName.split(' '),
          }),
        );
      }, [] as KulImage[]);
      // Noting to add
      if (categoryImagesToAdd.length === 0) return [];
      return imagesRepo.save(categoryImagesToAdd);
    });
  }

  async seedCategories(count: number): Promise<Category[]> {
    await this.seedCategoryImages();
    const images = await this.imagesService.findAll(ImageOwnerType.CATEGORY);
    const categories: Category[] = Array(count)
      .fill(1)
      .map(() =>
        Category.create({
          name: faker.random.words(2),
          description: faker.random.words(10),
          keywords: Array(3)
            .fill(1)
            .map(() => faker.random.word()),
          image: images[faker.datatype.number(images.length - 1)],
          seed: Seed.create({}),
        }),
      );
    return await this.dbTransactionService.runInTransaction((runner) => {
      const categoriesRepo = runner.manager.getRepository(Category);
      return categoriesRepo.save(categories);
    });
  }

  async deleteSeededCategories() {
    return this.dbTransactionService.runInTransaction(async (runner) => {
      const seeds = await runner.manager
        .createQueryBuilder(Seed, 'seed')
        .where('"categoryId" IS NOT NULL')
        .leftJoinAndSelect('seed.category', 'category')
        .getMany();
      const categories = seeds.map((seed) => seed.category);
      await runner.manager.remove(categories);
      return;
    });
  }

  private async generateImageUrl(): Promise<string> {
    return await fetch(`${randomImageApi}/600/400`).then((response) => {
      if (response.ok) return response.url;
      return faker.image.imageUrl(600, 400);
    });
  }
}
