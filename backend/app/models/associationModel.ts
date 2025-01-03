import { type JSONSchema, Model } from "objection";
import UnionModel from "./unionModel.js";

const schema = process.env.DBSCHEMA ? process.env.DBSCHEMA : "development";

class AssociationModel extends Model {
	static readonly tableName = `${schema}.associations`;

	id: number;
	union_id: number;
	name: string;
	description: string;
	email: string;
	management: object[];
	address: string;
	website: string;

	static relationMappings = {
		owner: {
			relation: Model.BelongsToOneRelation,
			modelClass: UnionModel,
			join: {
				from: "development.associations.union_id",
				to: "development.unions.id"
			}
		}
	};

	static get jsonSchema(): JSONSchema {
		return {
			type: "object",
			required: ["union_id", "name", "description", "email", "management", "address", "website"],
			properties: {
				id: { type: "integer" },
				union_id: { type: "integer" },
				name: { type: "string", minLength: 1, maxLength: 255 },
				description: { type: "string", minLength: 1, maxLength: 2000 },
				email: { type: "string", minLength: 1, maxLength: 255 },
				management: {
					type: "array",
					items: {
						type: "object",
						properties: {
							name: { type: "string", minLength: 1, maxLength: 255 },
							email: { type: "string", minLength: 1, maxLength: 255 },
							role: { type: "string", minLength: 1, maxLength: 255 }
						},
						required: ["name", "email", "role"]
					}
				},
				address: { type: "string", minLength: 1, maxLength: 255 },
				website: { type: "string", minLength: 1, maxLength: 255 }
			}
		};
	}

	static modifiers = {
		selectNameAndId(builder) {
			builder.select(["id", "name"]);
		}
	};
}

export default AssociationModel;
