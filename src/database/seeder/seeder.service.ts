import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { DbTransactionService } from '../../common/services/db-transaction';
import { User } from '../../users/entities/user.entity';
import { GoogleAccount } from '../../iam/accounts/google-accounts/entities/google-account.entity';
import { KulImage } from '../../images/entities/kul-image.entity';
import { ImageOwnerType } from '../../images/enums';
import { Shop } from '../../shops/entities/shop.entity';
import { Gender } from '../../users/enums';
import * as faker from 'faker';
import { UnitsService } from '../../units/units.service';
import { Unit } from '../../units/entities/unit.entity';
import { randomImageApi, randomUserApi, unitsNames } from './contants';
import { Category } from '../../categories/entities/category.entity';
import { ImagesService } from '../../images/images.service';
import { PhoneNumber } from '../../phone-numbers/entities/phone-number.entity';
import { v2 as cloudinary } from 'cloudinary';
import { CategoriesService } from '../../categories/categories.service';
import { In, Repository } from 'typeorm';
import { CloudinarySearchResponse } from '../../cloudinary/interfaces/cloudinary-response';
import { Seed } from './entities/seed.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { GetSeedDto } from './get-seed.dto';
import { OpeningHour } from '../../opening-hours/entities/opening-hour.entity';
import { Weekday } from '../../opening-hours/enums';
import { Service } from '../../services/entities/service.entity';
import { Bundle } from '../../bundles/entities/bundle.entity';
import { KulGeolocation } from 'src/geolocation/entities/kul-geolocation.entity';

@Injectable()
export class SeederService {
  constructor(
    @InjectRepository(Seed) private readonly seedRepository: Repository<Seed>,
    private readonly dbTransactionService: DbTransactionService,
    private readonly unitsService: UnitsService,
    private readonly imagesService: ImagesService,
    private readonly categoryService: CategoriesService,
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
      const kulGeolocationRepository =
        runner.manager.getRepository(KulGeolocation);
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

        const kulGeolocation = kulGeolocationRepository.create({
          post_code_country: randomUser.location.postcode,
          state: randomUser.location.state,
          street: randomUser.location.street.name,
          lat: parseFloat(randomUser.location.coordinates.latitude),
          lng: parseFloat(randomUser.location.coordinates.longitude),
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
          location: kulGeolocation,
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

    // Get categories or seed if none was found
    let categories = await this.categoryService
      .findAll({ limit: count })
      .then((res) => res.data);
    if (!categories.length) {
      categories = await this.seedCategories(10);
    }

    // Get units or seed if none was found
    let { data: units } = await this.unitsService.findAll();
    if (!units.length) {
      units = await this.seedUnits();
    }

    return await this.dbTransactionService.runInTransaction(async (runner) => {
      const shops: Shop[] = [];

      for (let i = 0; i < users.length; i++) {
        const user = users[i];
        // Randomly pick 2 categories for each shop
        const randomIndex = faker.random.number(categories.length - 2);
        const shopCategories: Category[] = categories.slice(
          randomIndex,
          randomIndex + 2,
        );

        const shop = Shop.create({
          name: faker.company.companyName(),
          bio: faker.random.words(10),
          description: faker.random.words(20),
          user,
          active: faker.datatype.boolean(),
          approved: faker.datatype.boolean() ? faker.date.past() : undefined,
          openingHours: Object.values(Weekday).map((day) =>
            OpeningHour.create({
              day,
              openFrom: faker.date.future(),
              openTo: faker.date.future(),
              seed: Seed.create({}),
            }),
          ),
          phoneNumbers: [
            PhoneNumber.create({
              phone_number: +faker.phone.phoneNumber('0#########'),
              post_code: faker.datatype.number({ min: 1000, max: 9999 }),
              seed: Seed.create({}),
            }),
          ],
          categories: shopCategories,
          seed: Seed.create({}),
          // To be added below
          services: [],
          bundles: [],
          images: [],
        });

        // Generate 3 images for each shop
        const images: KulImage[] = [];
        for (let i = 0; i < 3; i++) {
          images.push(
            KulImage.create({
              url: await this.generateImageUrl(),
              ownerType: ImageOwnerType.SHOP,
              seed: Seed.create({}),
            }),
          );
        }
        shop.images = images;

        // // Generate 3 services for each shop
        shop.services = Array(3)
          .fill(1)
          .map(() =>
            Service.create({
              name: faker.random.words(3),
              summary: faker.random.words(10),
              description: faker.random.words(20),
              category: shopCategories[faker.datatype.number(1)],
              cost: faker.datatype.number({ min: 1000, max: 10000 }),
              available: faker.datatype.boolean(),
              unit: units[faker.datatype.number(units.length - 1)],
              seed: Seed.create({}),
            }),
          );

        // // Generate a bundle for each shop
        shop.bundles = [
          Bundle.create({
            name: faker.random.words(3),
            services: shop.services!,
            description: faker.random.words(10),
            price: faker.datatype.number(100),
            unit: units[0],
            seed: Seed.create({}),
          }),
        ];

        shops.push(await runner.manager.save(shop));
      }
      return shops;
    });
  }

  async deleteSeededShops() {
    return this.dbTransactionService.runInTransaction(async (runner) => {
      const seeds = await runner.manager
        .createQueryBuilder(Seed, 'seed')
        .where('"shopId" IS NOT NULL')
        .leftJoinAndSelect('seed.shop', 'shop')
        .getMany();
      const shops = seeds.map((seed) => seed.shop);
      await runner.manager.remove(shops);
      return;
    });
  }

  async seedUnits(): Promise<Unit[]> {
    return await this.dbTransactionService.runInTransaction(async (runner) => {
      const unitsRepo = runner.manager.getRepository(Unit);
      const preSeededUnits = await unitsRepo.find({
        where: { name: In(unitsNames) },
      });
      const unitsToSeed = unitsNames.reduce((acc, name) => {
        if (!preSeededUnits.find((u) => u.name === name)) {
          acc.push(Unit.create({ name, seed: Seed.create({}) }));
        }
        return acc;
      }, [] as Unit[]);
      if (unitsToSeed.length === 0) return [];
      return await unitsRepo.save(unitsToSeed);
    });
  }

  async deleteSeededUnits() {
    return this.dbTransactionService.runInTransaction(async (runner) => {
      const seeds = await runner.manager
        .createQueryBuilder(Seed, 'seed')
        .where('"unitId" IS NOT NULL')
        .leftJoinAndSelect('seed.unit', 'unit')
        .getMany();
      const units = seeds.map((seed) => seed.unit);
      await runner.manager.remove(units);
      return;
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

  getSeeds(): Promise<GetSeedDto[]> {
    return this.seedRepository.find({
      loadRelationIds: true,
    }) as Promise<any[]>;
  }

  private async generateImageUrl(): Promise<string> {
    return await fetch(`${randomImageApi}/600/400`).then((response) => {
      if (response.ok) return response.url;
      return faker.image.imageUrl(600, 400);
    });
  }
}
