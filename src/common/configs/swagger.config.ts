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
    .addCookieAuth();

  const tags: [string, string][] = [
    ["Accounts", "User accounts used to authenticate"],
    ["Archives", "Archives holding public documents such as terms of service"],
    ["Authentication", "Authentication APIs"],
    ["Banners", "Banners displayed on the platform"],
    ["Bundles", "Bundles of services"],
    ["Categories", "Categorifes for grouping services and shops"],
    ["Faq", "FAQ of the platform"],
    ["Opening Hours", "Opening Hours for shops of the platform"],
    ["Phone Numbers", "Phone Numbers for users and shops of the platform"],
    ["Search", "Platform search engine"],
    ["Services", "Services for shop"],
    ["Favorites", "Shop Favorites of the platform"],
    ["Shop Requests", "Shop Request APIs"],
    ["Shops", "Shops registered on the platform"],
    ["Units", "Units of the platform"],
    ["Users", "Users of the platform"],
  ];
  if (isDev) {
    tags.push(
      ["Admin", "Admin APIs"],
      ["Geolocation", "Geolocation of users and shops"],
      ["Images", "Images uploaded to the platform"],
      ["Seeder", "Database seeder of the platform"],
    );
  }

  tags
    .sort((a, b) => a[0].localeCompare(b[0]))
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
