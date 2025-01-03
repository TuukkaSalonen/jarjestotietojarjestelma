import { type JSONSchema, Model, type QueryBuilder } from "objection";
import AssociationModel from "./associationModel.js";
import applicationCommentModel from "./applicationCommentModel.js";
import unionModel from "./unionModel.js";
import ApplicationAttachmentModel from "./applicationAttachmentModel.js";

const schema = process.env.DBSCHEMA ? process.env.DBSCHEMA : "development";

class ApplicationModel extends Model {
	static readonly tableName = `${schema}.applications`;
	static readonly idColumn = ["id"];

	id: number;
	union_id: number;
	association_id: number;
	application_name: string;
	application_data: object;
	send_date: string;
	status: string;

	static relationMappings = {
		association: {
			relation: Model.BelongsToOneRelation,
			modelClass: AssociationModel,
			join: {
				from: "development.applications.association_id",
				to: "development.associations.id"
			}
		},
		union: {
			relation: Model.BelongsToOneRelation,
			modelClass: unionModel,
			join: {
				from: "development.applications.union_id",
				to: "development.unions.id"
			}
		},
		comments: {
			relation: Model.HasManyRelation,
			modelClass: applicationCommentModel,
			join: {
				from: "development.applications.id",
				to: "development.application_comments.application_id"
			}
		},
		attachments: {
			relation: Model.HasManyRelation,
			modelClass: ApplicationAttachmentModel,
			join: {
				from: "development.applications.id",
				to: "development.application_attachments.application_id"
			}
		}
	};

	static get jsonSchema(): JSONSchema {
		return {
			type: "object",
			required: ["association_id", "application_name", "application_data"],
			properties: {
				id: { type: "integer" },
				union_id: { type: "integer" },
				association_id: { type: "integer" },
				application_name: { type: "string" },
				application_data: { type: "object" },
				send_date: { type: "string", format: "date" },
				status: { type: "string", minLength: 1, maxLength: 255 }
			}
		};
	}

	static queryAllNoUnionAndAssociationIds(
		id: number
	): QueryBuilder<ApplicationModel, ApplicationModel[]> {
		return this.query()
			.select("applications.id", "application_name", "application_data", "send_date", "status")
			.where("union_id", id);
	}

	static queryAssociationNoUnionAndAssociationIds(
		associationId: number,
		unionId
	): QueryBuilder<ApplicationModel, ApplicationModel[]> {
		return this.query()
			.select("applications.id", "application_name", "application_data", "send_date", "status")
			.where("association_id", associationId)
			.where("union_id", unionId);
	}

	static queryApplicationNoAssociationId(
		applicationId: number,
		unionId: number
	): QueryBuilder<ApplicationModel, ApplicationModel | undefined> {
		return this.query()
			.findById(applicationId)
			.select("id", "union_id", "application_name", "application_data", "send_date", "status")
			.where("union_id", unionId);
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

export default ApplicationModel;
