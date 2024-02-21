import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import {
  Brackets,
  ObjectLiteral,
  Repository,
  SelectQueryBuilder,
} from "typeorm";
import { InternalServerErrorException } from "@nestjs/common";

type Primitive = string | number | boolean | bigint | symbol | undefined | null;

type DeepKeyOf<T> = {
  [K in keyof T]?: T[K] extends Primitive | undefined
    ? true
    : T[K] extends Array<infer R> | undefined
    ? DeepKeyOf<R>
    : DeepKeyOf<T[K]>;
};

interface Options<T extends ObjectLiteral> {
  /** Repository of the entity */
  repo: Repository<T>;
  /** Fields to select */
  select?: DeepKeyOf<T>;
  /** Pagination query parameters */
  params: PaginationQueryDto;
  /** Fields to search */
  queryFields: Array<keyof T>;
  /** Filters to apply */
  filters?: Partial<Record<keyof T, any>>;
  /** Custom database query to apply */
  customQuery?: (query: SelectQueryBuilder<T>) => void;
  /** Include soft-deleted entities */
  withDeleted?: boolean;
}

export function getPaginationResult<T extends ObjectLiteral = any>({
  repo,
  select,
  params,
  queryFields,
  filters,
  customQuery,
  withDeleted,
}: Options<T>): Promise<[T[], number]> {
  const query = repo.createQueryBuilder("query");
  if (!query.expressionMap.mainAlias) throw new InternalServerErrorException();

  if (select) {
    // Find select field that are set to boolean
    const wholeFields: string[] = [];
    const relationFields: Partial<Record<string, DeepKeyOf<T>>> = {};
    Object.keys(select).forEach((field) => {
      if (typeof select[field] === "boolean") {
        wholeFields.push(field);
      } else {
        relationFields[field] = select[field] as any;
      }
    });
    // select whole fields
    query.select(wholeFields.map((field) => `query.${String(field)}`));
    // load relations with selected fields
    Object.keys(relationFields).forEach((relation) => {
      query.leftJoin(`query.${String(relation)}`, String(relation));
      query.addSelect(
        Object.keys(relationFields[relation]!).map(
          (field) => `${String(relation)}.${String(field)}`,
        ),
      );
    });
  }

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
  query.take(params.limit ?? 10);

  if (params.orderBy && params.order) {
    query.orderBy(`query.${params.orderBy}`, params.order);
  }

  if (withDeleted) {
    query.withDeleted();
  }

  return query.getManyAndCount();
}
