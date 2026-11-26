// drizzle-kit config. Reads DATABASE_URL from the root .env.
import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

config({ path: '../../.env' });

export default defineConfig({
	dialect: 'postgresql',
	schema: './src/schema/index.ts',
	out: './migrations',
	dbCredentials: { url: process.env.DATABASE_URL ?? '' }
});
