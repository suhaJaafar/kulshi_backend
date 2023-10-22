import {
  Injectable,
  OnApplicationBootstrap,
  OnApplicationShutdown,
} from "@nestjs/common";
import Redis from "ioredis";
import IORedis from "ioredis";
import { ConfigService } from "@nestjs/config";

export enum RedisDB {
  REFRESH_TOKEN = 0,
  PHONE_VERIFICATION = 1,
}

@Injectable()
export class RedisService
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private redisClients: Record<RedisDB, Redis>;

  constructor(private readonly configService: ConfigService) {}

  onApplicationBootstrap(): any {
    const host: string = this.configService.get("REDIS_HOST") ?? "";
    const password: string = this.configService.get("REDIS_PASSWORD") ?? "";
    const port: number = +this.configService.get("REDIS_PORT") ?? 0;

    // Initialize redisClients with array reduce of enum values
    this.redisClients = [
      RedisDB.REFRESH_TOKEN,
      RedisDB.PHONE_VERIFICATION,
    ].reduce(
      (clients: Record<RedisDB, Redis>, db: RedisDB) => {
        clients[db] = new IORedis({
          host,
          password,
          port,
          db,
        });
        return clients;
      },
      {} as Record<RedisDB, Redis>,
    );
  }

  onApplicationShutdown(): any {
    return Object.values(this.redisClients).map((client: Redis) =>
      client.quit(),
    );
  }

  setRefreshToken(key: string, value: string): Promise<"OK"> {
    return this.redisClients[RedisDB.REFRESH_TOKEN].set(key, value);
  }

  getRefreshToken(key: string): Promise<string | null> {
    return this.redisClients[RedisDB.REFRESH_TOKEN].get(key);
  }

  deleteRefreshToken(key: string): Promise<number> {
    return this.redisClients[RedisDB.REFRESH_TOKEN].del(key);
  }

  setPhoneVerification(key: string, value: string): Promise<"OK"> {
    return this.redisClients[RedisDB.PHONE_VERIFICATION].set(key, value);
  }

  getPhoneVerification(key: string): Promise<string | null> {
    return this.redisClients[RedisDB.PHONE_VERIFICATION].get(key);
  }

  deletePhoneVerification(key: string): Promise<number> {
    return this.redisClients[RedisDB.PHONE_VERIFICATION].del(key);
  }
}
