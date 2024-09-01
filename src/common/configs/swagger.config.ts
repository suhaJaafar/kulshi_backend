import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { INestApplication } from "@nestjs/common";
import { config } from "dotenv";
import { Tag } from "@app/enums";

config();

const backendUrl = process.env.PLATFORM_BACKEND ?? "https://api.kulshiapp.com";
const isDev = process.env.NODE_ENV === "development";
const environment = isDev ? "development" : "production";

export function setupSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle("Kulshi APIs")
    .setDescription("Kulshi app backend APIs")
    .setVersion("1.0")
    .setContact(
      "Kulshi team",
      "https://kulshiapp.com/support",
      "info@kulshiapp.com",
    )
    .addServer(backendUrl, environment)
    .addBearerAuth()
    .addCookieAuth();

  const tags: Record<Tag, string> = {
    [Tag.Accounts]: "User accounts used to authenticate",
    [Tag.Archives]:
      "Archives holding public documents such as terms of service",
    [Tag.Authentication]: "Authentication APIs",
    [Tag.Banners]: "Banners displayed on the platform",
    [Tag.Bundles]: "Bundles of services",
    [Tag.Categories]: "Categories for grouping services and shops",
    [Tag.Chat]: "Chat between users and shops",
    [Tag.Faq]: "FAQ of the platform",
    [Tag.OpeningHours]: "Opening Hours for shops of the platform",
    [Tag.PhoneNumbers]: "Phone Numbers for users and shops of the platform",
    [Tag.Search]: "Platform search engine",
    [Tag.Services]: "Services for shop",
    [Tag.Favorites]: "Shop Favorites of the platform",
    [Tag.ShopRequests]: "Shop Request APIs",
    [Tag.Shops]: "Shops registered on the platform",
    [Tag.Support]: "Support APIs",
    [Tag.Units]: "Units of the platform",
    [Tag.Users]: "Users of the platform",
    [Tag.Admin]: "Admin APIs",
    [Tag.Geolocation]: "Geolocation of users and shops",
    [Tag.Images]: "Images uploaded to the platform",
    [Tag.Seeder]: "Database seeder of the platform",
    [Tag.PlatformViews]: "Platform views",
    [Tag.Orders]: "Order Of Platform",
    [Tag.Notifications]: "Notification Of Platform",
  };

  if (!isDev) {
    // Hide admin APIs in production
    tags[Tag.Admin] = "";
    tags[Tag.Images] = "";
    tags[Tag.Seeder] = "";
  }

  Object.entries(tags)
    // Sort tags alphabetically
    .sort((a, b) => a[0].localeCompare(b[0]))
    // Remove empty tags
    .filter(([_name, val]) => !!val)
    .forEach(([name, description]) => config.addTag(name, description));

  const document = SwaggerModule.createDocument(app, config.build());

  SwaggerModule.setup("/swagger", app, document, {
    explorer: true,
    jsonDocumentUrl: "/swagger/api-docs.json",
    yamlDocumentUrl: "/swagger/api-docs.yaml",
    customSiteTitle: "Kulshi API",
    swaggerOptions: { docExpansion: "none" },
    customfavIcon: "/favicon.png",
    customCssUrl: "/swagger/swagger.css",
    customJs: "/swagger/swagger.js",
  });
}
