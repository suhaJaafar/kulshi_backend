import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KulGeolocation } from './entities/kul-geolocation.entity';
import { CreateGeolocationDto } from './dto/create-geolocation.dto';

@Injectable()
export class GeolocationService {
  constructor(
    @InjectRepository(KulGeolocation)
    private readonly kulGeolocationRepository: Repository<KulGeolocation>,
  ) {}

  async create(
    createGeolocationDto: CreateGeolocationDto,
  ): Promise<KulGeolocation> {
    const geolocation =
      this.kulGeolocationRepository.create(createGeolocationDto);
    return await this.kulGeolocationRepository.save(geolocation);
  }
}
