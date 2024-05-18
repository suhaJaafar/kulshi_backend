import { Bundle } from "@app/entities/bundle.entity";
import { KulGeolocation } from "@app/entities/kul-geolocation.entity";
import { Service } from "@app/entities/service.entity";
import { Shop } from "@app/entities/shop.entity";

export class ShopIndex {
  static fromEntity(entity: Shop): IShopIndex {
    const [lng, lat] = entity.location?.point.coordinates ?? [0, 0];
    return {
      objectID: entity.id,
      name: entity.name,
      description: entity.description,
      bio: entity.bio,
      active: entity.active,
      _geoloc: { lat, lng },
    };
  }
}

export class ServiceIndex {
  static fromEntity(entity: Service, location?: KulGeolocation): IServiceIndex {
    const [lng, lat] = location?.point.coordinates ?? [0, 0];
    return {
      objectID: String(entity.id),
      name: entity.name,
      description: entity.description,
      summary: entity.summary,
      active: entity.active,
      _geoloc: { lat, lng },
    };
  }
}

export class BundleIndex {
  static fromEntity(entity: Bundle, location?: KulGeolocation): IBundleIndex {
    const [lng, lat] = location?.point.coordinates ?? [0, 0];
    return {
      objectID: String(entity.id),
      name: entity.name,
      description: entity.description,
      price: entity.price,
      active: entity.active,
      _geoloc: { lat, lng },
    };
  }
}
