import { ApiQuery } from '@nestjs/swagger';

export const ApiPaginationQuery =
  (): MethodDecorator =>
  (
    target: any,
    propertyKey: string | symbol,
    descriptor: PropertyDescriptor,
  ) => {
    ApiQuery({
      name: 'limit',
      type: Number,
      required: false,
      description: 'Maximum number of items per page',
    })(target, propertyKey, descriptor);
    ApiQuery({
      name: 'offset',
      type: Number,
      required: false,
      description: 'Number of items to skip',
    })(target, propertyKey, descriptor);
  };
