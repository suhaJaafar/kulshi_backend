export function makeRedisKey(value: string, prefix: string) {
  return `${prefix}-${value}`;
}
