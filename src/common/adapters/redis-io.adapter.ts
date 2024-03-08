import { IoAdapter } from "@nestjs/platform-socket.io";
import { ServerOptions } from "socket.io";
import { createAdapter, RedisAdapter } from "@socket.io/redis-adapter";
import Redis from "ioredis";
import { ConfigService } from "@nestjs/config";
import { RedisDB } from "@app/enums";
import { Logger } from "@nestjs/common";
import { NestExpressApplication } from "@nestjs/platform-express";

export class RedisIoAdapter extends IoAdapter {
  private readonly logger = new Logger(RedisIoAdapter.name);
  private adapterConstructor: (nsp: any) => RedisAdapter;

  constructor(
    private readonly app: NestExpressApplication,
    private readonly configService: ConfigService,
  ) {
    super(app);
  }

  async initialize(): Promise<void> {
    const host: string = this.configService.get("REDIS_HOST") ?? "";
    const password: string = this.configService.get("REDIS_PASSWORD") ?? "";
    const port: number = +this.configService.get("REDIS_PORT") ?? 0;

    const pubClient = new Redis({
      host,
      password,
      port,
      db: RedisDB.CHAT_CLIENTS,
    });
    const subClient = pubClient.duplicate();

    function connectToRedis(client: Redis): Promise<void> {
      if (client.status === "connecting")
        return new Promise((resolve) => client.once("connect", resolve));
      return client.connect();
    }

    await Promise.all([connectToRedis(pubClient), connectToRedis(subClient)]);

    this.adapterConstructor = createAdapter(pubClient, subClient);
  }

  createIOServer(port: number, options?: ServerOptions): any {
    const server = super.createIOServer(port, options);
    server.adapter(this.adapterConstructor);
    return server;
  }
}
