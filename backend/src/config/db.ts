import pg from 'pg';
import { env } from './env.js';

// pg по умолчанию парсит timestamptz в JS Date. Тип Todo.created_at: string —
// врёт, если Date. Возвращаем строку как есть.
pg.types.setTypeParser(pg.types.builtins.TIMESTAMPTZ, (val) => val);
pg.types.setTypeParser(pg.types.builtins.TIMESTAMP, (val) => val);

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
});
