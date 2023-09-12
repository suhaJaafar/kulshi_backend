interface TransformParams {
  value: any;
}

export function parseStringInt({ value }: TransformParams) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  return parseInt(value, 10);
}

export function parseStringBoolean({ value }: TransformParams) {
  switch (true) {
    case typeof value === 'boolean':
      return value;
    case typeof value === 'string':
      if (value === 'true') return true;
      if (value === 'false') return false;
      else return value;
    default:
      return value;
  }
}

export function parseStringDate({ value }: TransformParams) {
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;
  return date;
}

export function parseUserRoles({ value }: TransformParams) {
  if (typeof value === 'string') {
    return [value];
  } else if (Array.isArray(value)) {
    if (value.every((v) => typeof v === 'string')) {
      return value;
    }
  }
  return value;
}

export function parseSimpleArray({ value }: TransformParams) {
  if (typeof value === 'string') return value.split(',');
  else if (Array.isArray(value)) return value;
  else return [];
}
