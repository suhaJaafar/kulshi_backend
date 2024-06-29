import { Injectable, UnauthorizedException } from "@nestjs/common";
import { RedisService } from "@app/vendors/redis";

@Injectable()
export class RefreshTokenIdsStorage {
  constructor(private readonly redisService: RedisService) {}

  /**
   * Inserts the token ID into the storage
   * @param userId User ID to insert the token for
   * @param tokenId Token ID to insert
   */
  async insert(userId: string, tokenId: string): Promise<void> {
    await this.redisService.setRefreshToken(this.getKey(userId), tokenId);
  }

  /**
   * Validates the token and returns true if it is valid
   * @param userId User ID to validate the token for
   * @param tokenId Token ID to validate
   * @throws {Error} if the token is invalid
   */
  async validate(userId: string, tokenId: string): Promise<boolean> {
    const storedId = await this.redisService.getRefreshToken(
      this.getKey(userId),
    );
    if (storedId !== tokenId) {
      throw new UnauthorizedException("Invalid refresh token");
    }
    return storedId === tokenId;
  }

  /**
   * Invalidates the token
   * @param userId User ID to invalidate the token for
   */
  async invalidate(userId: string): Promise<void> {
    await this.redisService.deleteRefreshToken(this.getKey(userId));
  }

  /**
   * Returns the key for the refresh token
   * @param userId User ID to get the key for
   */
  private getKey(userId: string): string {
    return `user-${userId}`;
  }
}
