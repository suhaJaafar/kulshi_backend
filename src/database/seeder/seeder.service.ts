import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { DbTransactionService } from '../../common/services/db-transaction';
import { User } from '../../users/entities/user.entity';
import { GoogleAccount } from '../../accounts/google-accounts/entities/google-account.entity';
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
import { KulGeolocation } from 'src/geolocation/entities/kul-geolocation.entity';

@Injectable()
export class SeederService {
  constructor(
    private readonly dbTransactionService: DbTransactionService,
    private readonly unitsService: UnitsService,
    private readonly imagesService: ImagesService,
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
    return await this.dbTransactionService.runInTransaction((runner) => {
      const googleAccountsRepo = runner.manager.getRepository(GoogleAccount);
      const usersRepo = runner.manager.getRepository(User);
      const imageRepo = runner.manager.getRepository(KulImage);
      const phoneNumberRepo = runner.manager.getRepository(PhoneNumber);
      const kulGeolocationRepository =
        runner.manager.getRepository(KulGeolocation);

      const users: User[] = [];
      for (let i = 0; i < randomUsers.length; i++) {
        const randomUser = randomUsers[i];
        const googleAccount = googleAccountsRepo.create({
          googleId: randomUser.login.md5,
          email: randomUser.email,
          emailVerified: randomUser.registered.date,
          picture: randomUser.picture.large,
        });
        const image = imageRepo.create({
          url: randomUser.picture.large,
          ownerType: ImageOwnerType.USER,
        });

        const phoneNumber = phoneNumberRepo.create({
          post_code: randomUser.location.postcode,
          phone_number: parseInt(randomUser.phone),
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
          location: kulGeolocation,
        });

        users.push(user);
      }
      return usersRepo.save(users);
    });
  }

  async seedShops(count: number): Promise<Shop[]> {
    const users = await this.seedUsers(count);
    const { data: units } = await this.unitsService.findAll();
    return await this.dbTransactionService.runInTransaction(async (runner) => {
      const shops: Shop[] = [];

      for (let i = 0; i < users.length; i++) {
        const user = users[i];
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
              shop,
            }),
          );
        }
        shops.push(await runner.manager.save(shop));
        await runner.manager.save(services);
      }
      return shops;
    });
  }

  async seedUnits() {
    const units = unitsNames.map((name) => {
      return Unit.create({ name });
    });
    return await this.dbTransactionService.runInTransaction((runner) => {
      const unitsRepo = runner.manager.getRepository(Unit);
      return unitsRepo.save(units);
    });
  }

  async seedCategories(count: number) {
    const images = await this.imagesService.findAll(ImageOwnerType.CATEGORY);
    if (!images.length) {
      throw new BadRequestException(
        'No images found for categories, create category images first!',
      );
    }
    const categories: Category[] = [];
    for (let i = 0; i < count; i++) {
      categories.push(
        Category.create({
          name: faker.random.words(2),
          description: faker.random.words(10),
          keywords: Array(3)
            .fill(1)
            .map(() => faker.random.word()),
          image: images[faker.datatype.number(images.length - 1)],
        }),
      );
    }
    return await this.dbTransactionService.runInTransaction((runner) => {
      const categoriesRepo = runner.manager.getRepository(Category);
      return categoriesRepo.save(categories);
    });
  }

  private generateImageUrl() {
    try {
      return fetch(`${randomImageApi}/600/400`).then((response) => {
        if (response.ok) {
          return response.url;
        }
        return faker.image.imageUrl(600, 400);
      });
    } catch (err) {
      console.error(err);
      return faker.image.imageUrl(600, 400);
    }
  }
}
