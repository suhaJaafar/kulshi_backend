import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';

const env = config().parsed || {};

const host = env.DATABASE_HOST || process.env.DATABASE_HOST;
const port = parseInt(env.DATABASE_PORT || process.env.DATABASE_PORT || '5432');
const username = env.DATABASE_USER || process.env.DATABASE_USER;
const password = env.DATABASE_PASSWORD || process.env.DATABASE_PASSWORD;
const database = env.DATABASE_NAME || process.env.DATABASE_NAME;
const nodeEnv = env.NODE_ENV || process.env.NODE_ENV || 'development';

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host,
  port,
  username,
  password,
  database,
  synchronize: nodeEnv === 'development',
  entities: ['dist/**/*.entity{.ts,.js}'],
  migrations: ['dist/db/migrations/**/*{.ts,.js}'],
};

const dataSource = new DataSource(dataSourceOptions);
export default dataSource;
