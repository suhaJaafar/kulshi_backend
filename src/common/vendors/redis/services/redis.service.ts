import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
} from "@nestjs/common";
import Redis from "ioredis";
import { ConfigService } from "@nestjs/config";

type Namespace = "RefreshToken" | "PhoneVerification";

@Injectable()
export class RedisService
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private redisClient: Redis;
  private readonly logger = new Logger(RedisService.name);

  constructor(private readonly configService: ConfigService) {}

  onApplicationBootstrap(): any {
    this.redisClient = new Redis({
      host: this.configService.getOrThrow("REDIS_HOST") ?? "",
      password: this.configService.getOrThrow("REDIS_PASSWORD") ?? "",
      port: +this.configService.getOrThrow("REDIS_PORT") || 0,
    }).on("error", (e) => this.logger.error(e));
  }

  onApplicationShutdown(): any {
    return this.redisClient.quit();
  }

  set(key: string, value: string, namespace: Namespace): Promise<"OK"> {
    return this.redisClient.set(`${namespace}-${key}`, value);
  }

  get(key: string, namespace: Namespace): Promise<string | null> {
    return this.redisClient.get(`${namespace}-${key}`);
  }

  delete(key: string, namespace: Namespace): Promise<number> {
    return this.redisClient.del(`${namespace}-${key}`);
  }
}
