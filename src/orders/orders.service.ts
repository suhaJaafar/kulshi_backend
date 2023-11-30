import { Injectable, InternalServerErrorException, NotFoundException } from "@nestjs/common";
import { Repository } from "typeorm";
import { Order } from "./entities/order.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { CreateOrderDto } from "./dto/create-order.dto";
import { conflictBoundary } from "@app/utils";
import { CloudinaryService } from "@app/vendors/cloudinary";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { Service } from "@app/entities/service.entity";
import { Bundle } from "@app/entities/bundle.entity";
import { UsersService } from "@app/services/users.service";
import { ServicesService } from "@app/services/services.service";
import { BundlesService } from "@app/services/bundles.service";
@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly repo: Repository<Order>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly usersService: UsersService,
    private readonly servicesService: ServicesService,
    private readonly bundlesService: BundlesService,
  ) {}

  async create({ userId, services, bundles, ...dto }: CreateOrderDto): Promise<Order> {
    const user = await this.usersService.findOneById(userId);
  
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found.`);
    }
  
    try {
      // Fetch prices
      const servicePrice = await this.getServicePrice(services);
      const bundlePrice = await this.getBundlePrice(bundles);

  
      // Create a new order
      const newOrder = Order.create({
        ...dto,
        users: [user],
        servicePrice,
        bundlePrice,
      });
  
      // Map the service and bundle IDs to the newOrder
      newOrder.services = await Promise.all(
        services.map(async (s) => {
          const service = new Service();
          service.id = s.serviceId;
          const serviceEntity = await this.servicesService.findOneById(s.serviceId);
      
          if (serviceEntity) {
            service.price = serviceEntity.price;
          } else {
            console.error(`Service with ID ${s.serviceId} not found.`);
          }
      
          return service;
        })
      );

      newOrder.bundles = await Promise.all(
        bundles.map(async (b) => {
          const bundle = new Bundle();
          bundle.id = b.bundleId;
          const bundleEntity = await this.bundlesService.findOneById(b.bundleId);
      
          if (bundleEntity) {
            bundle.price = bundleEntity.price;
          } else {
            console.error(`Service with ID ${b.bundleId} not found.`);
          }
      
          return bundle;
        })
      );
  
      // Calculate prices and set them in the newOrder
      newOrder.totalPrice = this.calculateTotalPrice(newOrder);
      newOrder.servicePrice = this.calculateServicePrice(newOrder, services);
      newOrder.bundlePrice = this.calculateBundlePrice(newOrder, bundles);
  
      newOrder.snapshotDetails = {
        user: userId,
        services: services,
        bundles: bundles,
      };
  
      // Save the newOrder to the database
      const savedOrder = await this.repo.save(newOrder);
      return savedOrder;
    } catch (err) {
      throw new InternalServerErrorException(err);
    }
  }

  private async getServicePrice(services: { serviceId: number; quantity: number }[]): Promise<number> {
    const servicePrices = await Promise.all(
      services.map(async (s) => {
        const service = await this.servicesService.findOneById(s.serviceId);
    
        if (service) {
          return service.price;
        }
    
        throw new NotFoundException(`Service with ID ${s.serviceId} not found.`);
      })
    );    
  
    return servicePrices.reduce((total, price) => total + price, 0);
  }
  
  
  private async getBundlePrice(bundles: { bundleId: number }[]): Promise<number> {
    const bundlePrices = await Promise.all(
      bundles.map(async (b) => {
        const bundle = await this.bundlesService.findOneById(b.bundleId);
  
        if (bundle) {
          return bundle.price;
        }
  
        throw new NotFoundException(`Bundle with ID ${b.bundleId} not found.`);
      })
    );
  
    return bundlePrices.reduce((total, price) => total + price, 0);
  }
  

  private calculateTotalPrice(order: Order): number {
    const serviceDTOs = (order.services || []).map(service => ({ serviceId: service.id, quantity: 1 }));
    const bundleDTOs = (order.bundles || []).map(bundle => ({ bundleId: bundle.id, quantity: 1 }));
  
    const servicePrice = this.calculateServicePrice(order, serviceDTOs);
    const bundlePrice = this.calculateBundlePrice(order, bundleDTOs);
  
    return servicePrice + bundlePrice;
  }
  
  
  

  private calculateServicePrice(order: Order, servicesFromDto: { serviceId: number; quantity: number }[]): number {
    const totalPrice = (servicesFromDto || []).reduce((totalPrice, dtoService) => {
      const orderService = (order.services || []).find((s) => s.id === dtoService.serviceId);
  
      if (orderService) {
        const servicePrice = orderService.price;
        const quantity = dtoService.quantity;
  
        const subtotal = servicePrice * quantity;
  
        console.log(`Service ID: ${dtoService.serviceId}, Subtotal: ${subtotal}`);
        return totalPrice + subtotal;
      }
  
      return totalPrice;
    }, 0);
  
    return totalPrice;
  }
  
  
  
  
  private calculateBundlePrice(order: Order, bundlesFromDto: { bundleId: number; quantity: number }[]): number {
    return (bundlesFromDto || []).reduce((totalPrice, dtoBundle) => {
      const orderBundle = (order.bundles || []).find((b) => b.id === dtoBundle.bundleId);
  
      if (orderBundle) {
        const bundlePrice = orderBundle.price || 0;
        const quantity = dtoBundle.quantity || 1;
  
        return totalPrice + bundlePrice * quantity;
      }
  
      return totalPrice;
    }, 0);
  }
  
  findAll() {
    return `This action returns all orders`;
  }

  findOne(id: number) {
    return `This action returns a #${id} order`;
  }

  remove(id: number) {
    return `This action removes a #${id} order`;
  }
}
