import { type JSONSchema, Model } from "objection";

const schema = process.env.DBSCHEMA ? process.env.DBSCHEMA : "development";

class ApplicationCommentModel extends Model {
	static readonly tableName = `${schema}.application_comments`;
	static readonly idColumn = ["id"];

	id: number;
	application_id: number;
	comment: string;

	static get jsonSchema(): JSONSchema {
		return {
			type: "object",
			required: ["application_id", "comment"],
			properties: {
				id: { type: "integer" },
				application_id: { type: "integer" },
				comment: { type: "string", minLength: 1, maxLength: 2000 }
			}
		};
	}

	static modifiers = {
		selectIdAndComment(builder) {
			builder.select(["id", "comment"]);
		},
		selectAttachmentById(builder, id) {
			builder.modify("attachments", (queryBuilder) => {
				queryBuilder.where("attachments.id", id);
			});
		}
	};
}

export default ApplicationCommentModel;
