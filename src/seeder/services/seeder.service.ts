import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import { fakerAR as faker } from "@faker-js/faker";
import { v2 as cloudinary } from "cloudinary";
import { FindOptionsWhere, In, IsNull, Not, Repository } from "typeorm";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { User } from "@app/entities/user.entity";
import { GoogleAccount } from "@app/entities/google-account.entity";
import { KulImage } from "@app/entities/kul-image.entity";
import {
  ImageOwnerType,
  UserGender,
  UserRole,
  ValidationConstraint,
  Weekday,
} from "@app/enums";
import { Shop } from "@app/entities/shop.entity";
import { UnitsService } from "@app/services/units.service";
import { KulUnit } from "@app/entities/unit.entity";
import { Category } from "@app/entities/category.entity";
import { ImagesService } from "@app/services/images.service";
import { PhoneNumber } from "@app/entities/phone-number.entity";
import { CategoriesService } from "@app/services/categories.service";
import { Seed } from "@app/entities/seed.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { GetSeedDto } from "@app/dto/get-seed.dto";
import { OpeningHour } from "@app/entities/opening-hour.entity";
import { Service } from "@app/entities/service.entity";
import { Bundle } from "@app/entities/bundle.entity";
import { KulGeolocation } from "@app/entities/kul-geolocation.entity";
import { PushChatMessageType, unitsNames } from "../constants";
import { ArabicLorem } from "../utils/arabic-lorem-generator";
import { CategoryUses } from "src/categories/category.enum";
import { EventsGateway } from "../../events/events.gateway";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { ChatMessageDto } from "@app/dto/chat-message.dto";
import { GenericValidationError } from "@app/dto/validation-error.dto";

@Injectable()
export class SeederService {
  constructor(
    @InjectRepository(Seed) private readonly seedRepository: Repository<Seed>,
    @InjectRepository(ChatMessage)
    private readonly chatMessageRepository: Repository<ChatMessage>,
    private readonly dbTransactionService: DbTransactionService,
    private readonly unitsService: UnitsService,
    private readonly imagesService: ImagesService,
    private readonly categoryService: CategoriesService,
    private readonly eventsGateway: EventsGateway,
  ) {}

  async seedUsers(count: number, roles: UserRole[] = []): Promise<User[]> {
    return await this.dbTransactionService.runInTransaction(async (runner) => {
      const users: User[] = [];
      for (let i = 0; i < count; i++) {
        const gender =
          faker.person.gender() === "male"
            ? UserGender.Male
            : UserGender.Female;
        const picture = faker.image.urlLoremFlickr({ category: "people" });
        const email = faker.internet.email();
        const user = User.create({
          givenName: faker.person.firstName(),
          familyName: faker.person.lastName(),
          email,
          googleAccount: GoogleAccount.create({
            googleId: faker.string.uuid(),
            email,
            emailVerified: new Date(),
            picture,
          }),
          image: KulImage.create({
            url: picture,
            ownerType: ImageOwnerType.User,
          }),
          gender,
          phoneNumber: PhoneNumber.create({
            countryCode: +faker.phone.number("###"),
            phoneNumber: faker.phone.number("#########"),
            phoneVerified: new Date(),
          }),
          seed: Seed.create(),
          location: KulGeolocation.create({
            country: faker.location.country(),
            state: faker.location.state(),
            postCode: faker.location.zipCode(),
            street: faker.location.street(),
            houseNumber: faker.number.int({ min: 1, max: 100 }),
            seed: Seed.create(),
            point: {
              type: "Point",
              coordinates: [
                faker.location.latitude(),
                faker.location.longitude(),
              ],
            },
          }),
          favoriteShops: [],
        });
        if (roles.length) {
          if (user.roles) {
            user.roles = Array.from(new Set([...user.roles, ...roles]));
          } else {
            user.roles = Array.from(new Set([UserRole.User, ...roles]));
          }
        }

        users.push(user);
      }
      return await runner.manager.save(users);
    });
  }

  async deleteSeededUsers() {
    return this.dbTransactionService.runInTransaction(async (runner) => {
      const seeds = await runner.manager
        .createQueryBuilder(Seed, "seed")
        .where('"userId" IS NOT NULL')
        .leftJoinAndSelect("seed.user", "user")
        .getMany();
      const users = seeds.map((seed) => seed.user);
      await runner.manager.remove(users);
      return;
    });
  }

  async seedShops(count: number): Promise<Shop[]> {
    const users = await this.seedUsers(count, [UserRole.Shop]);

    // Get categories or seed if none was found
    let categories = await this.categoryService
      .findAll()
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
        let randomIndex = 0;
        if (categories.length >= 2) {
          randomIndex = faker.number.int({
            min: 0,
            max: categories.length - 2,
          });
        }
        const shopCategories: Category[] = categories.slice(
          randomIndex,
          randomIndex + 2,
        ) as Category[];

        const shop = Shop.create({
          name: faker.company.name(),
          bio: ArabicLorem.words(10),
          description: ArabicLorem.words(20),
          user,
          active: faker.datatype.boolean(),
          approvedAt: faker.datatype.boolean() ? faker.date.past() : undefined,
          openingHours: [
            Weekday.Monday,
            Weekday.Tuesday,
            Weekday.Wednesday,
            Weekday.Thursday,
            Weekday.Friday,
            Weekday.Saturday,
            Weekday.Sunday,
          ].map((day) =>
            OpeningHour.create({
              day,
              openFrom: faker.date.future(),
              openTo: faker.date.future(),
              seed: Seed.create(),
            }),
          ),
          email: faker.internet.email(),
          phoneNumbers: [
            PhoneNumber.create({
              phoneNumber: faker.phone.number("#########"),
              countryCode: faker.number.int({ min: 1000, max: 9999 }),
              phoneVerified: faker.date.past(),
              seed: Seed.create(),
            }),
          ],
          location: KulGeolocation.create({
            country: faker.location.country(),
            state: faker.location.state(),
            postCode: faker.location.zipCode(),
            street: faker.location.street(),
            houseNumber: faker.number.int({ min: 1, max: 100 }),
            seed: Seed.create(),
            point: {
              type: "Point",
              coordinates: [
                faker.location.latitude(),
                faker.location.longitude(),
              ],
            },
          }),
          categories: shopCategories,
          seed: Seed.create(),
          // To be added below
          services: [],
          bundles: [],
          images: [],
          viewCount: 0,
        });

        // Generate 3 images for each shop
        const images: KulImage[] = [];
        for (let i = 0; i < 3; i++) {
          images.push(
            KulImage.create({
              url: faker.image.urlLoremFlickr({
                width: 300,
                height: 200,
                category: "business",
              }),
              ownerType: ImageOwnerType.Shop,
              seed: Seed.create(),
            }),
          );
        }
        shop.images = images;
        shop.coverId = images[0].id;

        // // Generate 3 services for each shop
        shop.services = Array(3)
          .fill(1)
          .map(() =>
            Service.create({
              name: ArabicLorem.words(3),
              summary: ArabicLorem.words(10),
              description: ArabicLorem.words(20),
              category: shopCategories[faker.number.int(1)],
              price: faker.number.int({ min: 1e4, max: 1e6 }),
              active: faker.datatype.boolean(),
              unit: units[faker.number.int(units.length - 1)],
              seed: Seed.create(),
            }),
          );

        // // Generate a bundle for each shop
        shop.bundles = [
          Bundle.create({
            name: ArabicLorem.words(3),
            services: shop.services!,
            description: ArabicLorem.words(10),
            price: faker.number.int({ min: 1e4, max: 1e6 }),
            active: faker.datatype.boolean(),
            seed: Seed.create(),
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
        .createQueryBuilder(Seed, "seed")
        .where('"shopId" IS NOT NULL')
        .leftJoinAndSelect("seed.shop", "shop")
        .getMany();
      const shops = seeds.map((seed) => seed.shop);
      await runner.manager.remove(shops);
      return;
    });
  }

  async seedUnits(): Promise<KulUnit[]> {
    return await this.dbTransactionService.runInTransaction(async (runner) => {
      const unitsRepo = runner.manager.getRepository(KulUnit);
      const preSeededUnits = await unitsRepo.find({
        where: { name: In(unitsNames) },
      });
      const unitsToSeed = unitsNames.reduce((acc, name) => {
        if (!preSeededUnits.find((u) => u.name === name)) {
          acc.push(KulUnit.create({ name, seed: Seed.create() }));
        }
        return acc;
      }, [] as KulUnit[]);
      if (unitsToSeed.length === 0) return [];
      return await unitsRepo.save(unitsToSeed);
    });
  }

  async deleteSeededUnits() {
    return this.dbTransactionService.runInTransaction(async (runner) => {
      const seeds = await runner.manager
        .createQueryBuilder(Seed, "seed")
        .where('"unitId" IS NOT NULL')
        .leftJoinAndSelect("seed.unit", "unit")
        .getMany();
      const units = seeds.map((seed) => seed.unit);
      await runner.manager.remove(units);
      return;
    });
  }

  async seedCategoryImages(): Promise<KulImage[]> {
    // Get all images in cloudinary seed folder
    const seedImagesInCloud: CloudinarySearchResponse = await cloudinary.search
      .expression("folder:seed")
      .execute();
    if (!seedImagesInCloud.total_count)
      throw new InternalServerErrorException("Can't find seed images");
    const images = seedImagesInCloud.resources;
    return await this.dbTransactionService.runInTransaction(async (runner) => {
      const imagesRepo = runner.manager.getRepository(KulImage);
      // Find all pre-seeded images
      const preSeededImages = await imagesRepo.find({
        where: {
          ownerType: ImageOwnerType.Category,
          url: In(images.map((i) => i.secure_url)),
        },
      });
      const categoryImagesToAdd: KulImage[] = images.reduce((acc, image) => {
        // If image is already pre-seeded, skip
        if (preSeededImages.find((i) => i.url === image.secure_url)) return acc;
        const imageName = image.filename
          .replace(/_[^_]*$/, "")
          .replace(/_/g, " ");
        return acc.concat(
          KulImage.create({
            url: image.secure_url,
            ownerType: ImageOwnerType.Category,
            alt: imageName,
            keywords: imageName.split(" "),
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
    const images = await this.imagesService.findAll({
      ownerType: ImageOwnerType.Category,
      limit: count,
    });
    const categories: Category[] = Array(count)
      .fill(1)
      .map(() =>
        Category.create({
          name: ArabicLorem.words(2),
          description: ArabicLorem.words(10),
          keywords: Array(3)
            .fill(1)
            .map(() => ArabicLorem.word()),
          image: images.data[faker.number.int(images.data.length - 1)],
          seed: Seed.create(),
          usedFor: CategoryUses.Shop,
          viewCount: 0,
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
        .createQueryBuilder(Seed, "seed")
        .where('"categoryId" IS NOT NULL')
        .leftJoinAndSelect("seed.category", "category")
        .getMany();
      const categories = seeds.map((seed) => seed.category);
      await runner.manager.remove(categories);
      return;
    });
  }

  async pushChat(
    conversationId: number,
    type: PushChatMessageType,
  ): Promise<void> {
    const where: FindOptionsWhere<ChatMessage> = {
      conversation: { id: conversationId },
    };

    // Create where conditions based on message type
    switch (type) {
      case PushChatMessageType.Message:
        where.content = Not(IsNull());
        break;
      case PushChatMessageType.Image:
        where.image = Not(IsNull());
        break;
      case PushChatMessageType.Order:
      case PushChatMessageType.OrderStatus:
        where.order = Not(IsNull());
        break;
    }

    // Get the message
    const message = await this.chatMessageRepository
      .findOne({
        where,
        order: { createdAt: "DESC" },
        select: ChatMessageDto.Select,
        relations: ChatMessageDto.Relations,
      })
      .then((res) => res && ChatMessageDto.fromEntity(res));

    // Verify message
    if (!message) {
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "conversationId",
          message:
            "No messages found for this conversation matching the requirements",
          constraint: ValidationConstraint.IsValid,
        }),
      );
    }

    if (type === PushChatMessageType.OrderStatus) {
      const lastOrderStatus = message.order?.orderStatuses?.slice(-1)[0];
      if (!lastOrderStatus) {
        throw new BadRequestException(
          GenericValidationError.errorFrom({
            property: "conversationId",
            message: "No order statuses found for this conversation",
            constraint: ValidationConstraint.IsValid,
          }),
        );
      }
      // Send order status update
      this.eventsGateway.sendOrderStatusUpdate(lastOrderStatus, conversationId);
    } else {
      // Send message
      this.eventsGateway.sendChatMessageByConversationId(
        message,
        conversationId,
      );
    }
  }

  getSeeds(): Promise<GetSeedDto[]> {
    return this.seedRepository.find({
      loadRelationIds: true,
    }) as Promise<any[]>;
  }
}
