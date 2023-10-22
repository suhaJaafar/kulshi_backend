import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { INestApplication } from "@nestjs/common";
import { config } from "dotenv";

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
    .addCookieAuth()
    .addTag(
      "Archives",
      "Archives holding public documents such as terms of service",
    )
    .addTag("Authentication", "Authentication APIs")
    .addTag("Banners", "Banners displayed on the platform")
    .addTag("Bundles", "Bundles of services")
    .addTag("Categories", "Categorifes for grouping services and shops")
    .addTag("Opening Hours", "Opening Hours for shops of the platform")
    .addTag("Search", "Platform search engine")
    .addTag("Services", "Services for shop")
    .addTag("Shops", "Shops registered on the platform")
    .addTag("Shop Request", "Shop Request APIs")
    .addTag("Units", "Units of the platform")
    .addTag("Users", "Users of the platform")
    .addTag("Faq", "FAQ of the platform")
    .addTag("Accounts", "User accounts used to authenticate")
    .addTag("Shop Favorites", "Shop Favorites of the platform")
    .addTag(
      "Phone Numbers",
      "Phone Numbers for users and shops of the platform",
    );

  if (isDev) {
    config
      .addTag("Geolocation", "Geolocation of users and shops")
      .addTag("Google Accounts", "Google accounts used to authenticate")
      .addTag("Facebook Accounts", "Facebook accounts used to authenticate")
      .addTag("Images", "Images uploaded to the platform")
      .addTag("Seeder", "Database seeder of the platform")
      .addTag("Admin", "Admin APIs")
      .addTag("Shop Requests Admin", "Shop Requests Admin APIs")
      .addTag("Bundles Admin", "Bundles Admin APIs")
      .addTag("Search Admin", "Search Admin APIs")
      .addTag("Shops Admin", "Shops Admin APIs");
  }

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
