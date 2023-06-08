import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { Service } from './entities/service.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

// @Injectable()
// export class ServicesService {
//   create(createServiceDto: CreateServiceDto) {
//     return 'This action adds a new service';
//   }

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
  ) {}

  findAll() {
    return this.serviceRepository.find();
  }

  async findOne(id: string) {
    const service = await this.serviceRepository.findOne({
      where: { id: +id },
    });
    if (!service) {
      throw new NotFoundException(`service #${id} not found`);
    }
    return service;
  }

  create(CreateServiceDto: CreateServiceDto) {
    const service = this.serviceRepository.create(CreateServiceDto);
    return this.serviceRepository.save(service);
  }

  async update(id: string, updateServiceDto: UpdateServiceDto) {
    const service = await this.serviceRepository.preload({
      id: +id,
      ...updateServiceDto,
    });
    if (!service) {
      throw new NotFoundException(`service #${id} not found`);
    }
    return this.serviceRepository.save(service);
  }

  async remove(id: string) {
    const service = await this.findOne(id);
    return this.serviceRepository.remove(service);
  }

  //   findOne(id: number) {
  //     return `This action returns a #${id} service`;
  //   }

  //   update(id: number, updateServiceDto: UpdateServiceDto) {
  //     return `This action updates a #${id} service`;
  //   }

  //   remove(id: number) {
  //     return `This action removes a #${id} service`;
  //   }
}
