import { type JSONSchema, Model } from "objection";
import UnionModel from "./unionModel.js";

const schema = process.env.DBSCHEMA ? process.env.DBSCHEMA : "development";

class RegistrationApplicationModel extends Model {
	static readonly tableName = `${schema}.registration_applications`;
	static readonly idColumn = ["id"];

	id: string;
	union_id: number;
	association_name?: string;
	association_website_url?: string;
	contact_person?: string;
	email: string;
	information?: string;
	send_date: string;
	status: string;

	static relationMappings = {
		owner: {
			relation: Model.BelongsToOneRelation,
			modelClass: UnionModel,
			join: {
				from: "registration_applications.union_id",
				to: "unions.id"
			}
		}
	};

	static get jsonSchema(): JSONSchema {
		return {
			type: "object",
			required: [
				"union_id",
				"association_name",
				"association_website_url",
				"contact_person",
				"email",
				"information"
			],
			properties: {
				id: { type: "string" },
				union_id: { type: "integer" },
				association_name: { type: "string", minLength: 1, maxLength: 255 },
				association_website_url: { type: "string", minLength: 1, maxLength: 255 },
				contact_person: { type: "string", minLength: 1, maxLength: 255 },
				email: { type: "string", minLength: 1, maxLength: 255 },
				information: { type: "string", minLength: 1, maxLength: 2000 },
				send_date: { type: "string", format: "date" },
				status: { type: "string" }
			}
		};
	}

	static get jsonAttributes(): [string] {
		return ["send_date"];
	}

	$parseDatabaseJson(json): JSON {
		json = super.$parseDatabaseJson(json);
		json.send_date = new Date(json.send_date).toLocaleDateString("en-GB");
		return json;
	}
}

export default RegistrationApplicationModel;
