import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import {
  Brackets,
  FindOptionsUtils,
  ObjectLiteral,
  Repository,
  SelectQueryBuilder,
} from "typeorm";
import { InternalServerErrorException } from "@nestjs/common";

interface Options<T extends ObjectLiteral> {
  repo: Repository<T>;
  params: PaginationQueryDto;
  queryFields: Array<keyof T>;
  filters?: Partial<Record<keyof T, any>>;
  customQuery?: (query: SelectQueryBuilder<T>) => void;
  withDeleted?: boolean;
}

export function getPaginationResult<T extends ObjectLiteral = any>({
  repo,
  params,
  queryFields,
  filters,
  customQuery,
  withDeleted,
}: Options<T>): Promise<[T[], number]> {
  const query = repo.createQueryBuilder("query");
  if (!query.expressionMap.mainAlias) throw new InternalServerErrorException();
  const metadata = query.expressionMap.mainAlias.metadata;
  FindOptionsUtils.joinEagerRelations(query, query.alias, metadata);

  if (params.query && queryFields.length) {
    query.andWhere(
      new Brackets((qb) => {
        queryFields.forEach((field) => {
          qb.orWhere(
            `(SELECT CAST(query.${String(field)} as VarChar)) ILIKE :keywords`,
            {
              keywords: `%${params.query}%`,
            },
          );
        });
      }),
    );
  }

  if (filters) {
    for (const filter in filters) {
      if (filters[filter] !== undefined) {
        let operator = "=";
        if (Array.isArray(filters[filter])) {
          operator = "@>";
        }
        query.andWhere(`query.${filter} ${operator} :${filter}`, {
          [filter]: filters[filter],
        });
      }
    }
  }

  if (customQuery) {
    customQuery(query);
  }

  query.skip(params.offset ?? 0);
  if (typeof params.limit === "number") query.take(params.limit ?? 10);

  if (params.orderBy && params.order) {
    query.orderBy(`query.${params.orderBy}`, params.order);
  }

  if (withDeleted) {
    query.withDeleted();
  }

  return query.getManyAndCount();
}
