import "dotenv/config";
import { type Knex } from "knex";

const env = process.env;

const configDevelopment: Knex.Config = {
	client: "pg",
	connection: {
		password: env.PGPASSWORD ? env.PGPASSWORD : "pass",
		host: env.PGHOST ? env.PGHOST : "database",
		database: env.DATABASE ? env.DATABASE : "db",
		port: env.PGPORT ? parseInt(env.PGPORT) : 5432,
		user: env.PGUSER ? env.PGUSER : "user",
		charset: "utf8"
	},
	pool: {
		min: 2,
		max: 10
	}
};

const configProduction: Knex.Config = {
	client: "pg",
	connection: {
		password: env.PGPASSWORD ? env.PGPASSWORD : "pass",
		host: env.PGHOST ? env.PGHOST : "database",
		database: env.DATABASE ? env.DATABASE : "db",
		port: env.PGPORT ? parseInt(env.PGPORT) : 5432,
		user: env.PGUSER ? env.PGUSER : "user",
		charset: "utf8"
	},
	pool: {
		min: 2,
		max: 10
	}
};
const environment: string = process.env.ENVIRONMENT ?? "development";
const config = environment === "production" ? configProduction : configDevelopment;

export default config;
