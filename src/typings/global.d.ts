declare module 'marked-mangle' {
  export function mangle(): import('marked').MarkedOptions;
}

declare type ExcludedEntityFields = 'id' | 'createdAt' | 'updatedAt';
