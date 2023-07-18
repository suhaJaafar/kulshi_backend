import { PaginationQueryDto } from '../dto/pagination-query.dto/pagination-query.dto';
import { FindManyOptions, FindOptionsOrder } from 'typeorm';

export function getPaginationOptions<T>(params: PaginationQueryDto) {
  const { order, orderBy } = params;
  let sort: FindOptionsOrder<any> = {};
  if (order && orderBy) {
    sort = { [orderBy]: order };
  }
  const options: FindManyOptions<T> = {
    take: params.limit ?? 10,
    order: sort,
    where: {},
  };
  if (params.offset) options.skip = params.offset;
  return options;
}
