import { type JSONSchema, Model } from "objection";

const schema = process.env.DBSCHEMA ? process.env.DBSCHEMA : "development";

class UnionModel extends Model {
	static readonly tableName = `${schema}.unions`;

	static readonly idColumn = ["id"];

	id: number;
	union_name?: string;
	union_website_url?: string;
	chairperson?: string;
	email?: string;
	realm: string;

	static get jsonSchema(): JSONSchema {
		return {
			type: "object",
			required: ["union_name", "union_website_url", "chairperson", "email", "realm"],
			properties: {
				id: { type: "integer" },
				union_name: { type: "string", minLength: 1, maxLength: 255 },
				union_website_url: { type: "string", minLength: 1, maxLength: 255 },
				chairperson: { type: "string", minLength: 1, maxLength: 255 },
				email: { type: "string", minLength: 1, maxLength: 255 },
				realm: { type: "string", minLength: 1, maxLength: 255 }
			}
		};
	}
}

export default UnionModel;
