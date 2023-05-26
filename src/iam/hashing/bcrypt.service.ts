import { Injectable } from '@nestjs/common';
import { HashingService } from './hashing.service';
import { compare, genSalt, hash } from 'bcryptjs';

@Injectable()
export class BcryptService implements HashingService {
  async hash(data: string): Promise<string> {
    const salt = await genSalt(10);
    return hash(data, salt);
  }

  compare(data: string, hash: string): Promise<boolean> {
    return compare(data, hash);
  }
}
