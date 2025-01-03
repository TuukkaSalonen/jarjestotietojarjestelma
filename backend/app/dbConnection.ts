import knex from "knex";
import config from "./knex/knexfile.js";
import { Model } from "objection";

const db = async (): Promise<any> => {
	try {
		const connection = knex(config);
		Model.knex(connection);
		// Sanity check
		await connection.raw("SELECT 1");

		console.log("Connected to the database");
		return connection;
	} catch (error) {
		console.error("Error connecting to the database:", error);
		throw error;
	}
};

export default db;
