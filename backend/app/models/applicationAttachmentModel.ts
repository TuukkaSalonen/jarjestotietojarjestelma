import { type JSONSchema, Model } from "objection";

const schema = process.env.DBSCHEMA ? process.env.DBSCHEMA : "development";

class ApplicationAttachmentModel extends Model {
	static readonly tableName = `${schema}.application_attachments`;
	static readonly idColumn = ["id"];

	id: number;
	application_id: number;
	filename: string;
	filename_user: string;

	static get jsonSchema(): JSONSchema {
		return {
			type: "object",
			required: ["application_id", "filename", "filename_user"],
			properties: {
				id: { type: "integer" },
				application_id: { type: "integer" },
				filename: { type: "string", minLength: 1, maxLength: 250 },
				filename_user: { type: "string", minLength: 1, maxLength: 250 }
			}
		};
	}

	static modifiers = {
		excludeApplicationId(builder) {
			builder.select(["id", "filename", "filename_user"]);
		}
	};
}

export default ApplicationAttachmentModel;
