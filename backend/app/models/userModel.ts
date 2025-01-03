import { type JSONSchema, Model } from "objection";
import UnionModel from "./unionModel.js";
import AssociationModel from "./associationModel.js";

const schema = process.env.DBSCHEMA ? process.env.DBSCHEMA : "development";

class UserModel extends Model {
	static readonly tableName = `${schema}.users`;

	id: string;
	union_id: number;
	association_id?: number | null;
	disabled: boolean;

	static relationMappings = {
		union: {
			relation: Model.BelongsToOneRelation,
			modelClass: UnionModel,
			join: {
				from: "development.users.union_id",
				to: "development.unions.id"
			}
		},
		association: {
			relation: Model.BelongsToOneRelation,
			modelClass: AssociationModel,
			join: {
				from: "development.users.association_id",
				to: "development.associations.id"
			}
		}
	};

	static get jsonSchema(): JSONSchema {
		return {
			type: "object",
			required: ["id", "union_id", "association_id"],

			properties: {
				id: { type: "string", format: "uuid" },
				union_id: { type: "integer" },
				association_id: { type: ["integer", "null"] },
				disabled: { type: "boolean" }
			}
		};
	}
}

export default UserModel;
