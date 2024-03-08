import {
  Injectable,
  OnApplicationBootstrap,
  OnApplicationShutdown,
} from "@nestjs/common";
import Redis from "ioredis";
import { ConfigService } from "@nestjs/config";
import { RedisDB } from "@app/enums";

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
      RedisDB.RefreshToken,
      RedisDB.PhoneVerification,
    ].reduce(
      (clients: Record<RedisDB, Redis>, db: RedisDB) => {
        clients[db] = new Redis({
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
    return this.redisClients[RedisDB.RefreshToken].set(key, value);
  }

  getRefreshToken(key: string): Promise<string | null> {
    return this.redisClients[RedisDB.RefreshToken].get(key);
  }

  deleteRefreshToken(key: string): Promise<number> {
    return this.redisClients[RedisDB.RefreshToken].del(key);
  }

  setPhoneVerification(key: string, value: string): Promise<"OK"> {
    return this.redisClients[RedisDB.PhoneVerification].set(key, value);
  }

  getPhoneVerification(key: string): Promise<string | null> {
    return this.redisClients[RedisDB.PhoneVerification].get(key);
  }

  deletePhoneVerification(key: string): Promise<number> {
    return this.redisClients[RedisDB.PhoneVerification].del(key);
  }
}
