import { expect, test } from "vitest";
import db from "../../dbConnection.js";

// TODO: This is more of an integration test. Add integration tests as their own phase to gitlab's pipeline.
test.skip(
	"db connection should work",
	async () => {
		const connection = await db();
		expect(connection).not.toBe(null);
	},
	{
		timeout: 10000
	}
);
