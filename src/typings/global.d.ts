declare module 'marked-mangle' {
  export function mangle(): import('marked').MarkedOptions;
}

declare type ExcludedEntityFields = 'id' | 'createdAt' | 'updatedAt';

declare interface FindManyResponse<T> {
  data: T[];
  total: number;
  offset: number;
  limit: number;
}
