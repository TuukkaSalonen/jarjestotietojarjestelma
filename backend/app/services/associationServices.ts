import { transaction } from "objection";
import AssociationModel from "../models/associationModel.js";
import UnionModel from "../models/unionModel.js";
import { getUnionByRealmName } from "./unionServices.js";
import { associationDataValidator } from "../utils/validation.js";
import * as keycloakGroupServices from "./keycloakGroupServices.js";

/**
 * Creates a new association in the database and adds a corresponding group to Keycloak.
 *
 * @param {string} realm - The name of the realm.
 * @param {object} associationData - Data for the new association.
 * @param {string} associationData.name - The name of the association.
 * @param {string} associationData.description - The description of the association.
 * @param {string} associationData.email - The email of the association.
 * @param {string} associationData.address - The address of the association.
 * @param {string} associationData.website - The website of the association.
 * @param {Array<Object>} associationData.management - List of management persons of the association.
 * @param {string} associationData.management[].name - The name of the management person.
 * @param {string} associationData.management[].email - The email of the management person.
 * @param {string} associationData.management[].role - The role of the management person.
 * @returns {{
 *   status: number,
 *   data?: {
 *     id: number,
 *     union_id: number,
 *     name: string,
 *     description: string,
 *     email: string,
 *     address: string,
 *     website: string,
 *     management: Array<Object>
 *   },
 *   message?: string
 * }} - Result of the operation (status with either data on success or message on failure).
 */
export const createAssociation = async (realm: string, associationData: any): Promise<any> => {
	try {
		const result = await transaction(AssociationModel.knex(), async (trx) => {
			const union = await getUnionByRealmName(realm);
			if (!union?.id) {
				return { status: 404, message: "Resource does not exist" };
			}
			if (!associationDataValidator(associationData)) {
				return { status: 400, message: "Invalid request" };
			}
			const unionId = union.id;

			const existingAssociation = await AssociationModel.query()
				.where("name", associationData.name)
				.first();

			if (existingAssociation) {
				return { status: 409, message: "Association already exists" };
			}

			const newAssociation = await AssociationModel.query(trx).insert({
				union_id: unionId,
				name: associationData.name,
				description: associationData.description,
				email: associationData.email,
				management: associationData.management,
				address: associationData.address,
				website: associationData.website
			});

			try {
				await keycloakGroupServices.addGroupToKeycloak(realm, { name: associationData.name });
			} catch (error) {
				await trx.rollback();
				throw error;
			}

			return { status: 201, data: newAssociation };
		});
		if (!result) {
			return { status: 404, message: "Resource does not exist" };
		}
		return result;
	} catch (error) {
		console.error("Error: ", error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		}
		return { status: 500, message: "Internal server error" };
	}
};

/**
 * Retrieves all associations for a given realm/union.
 *
 * @param {string} realm - The name of the realm.
 * @returns {{
 *   status: number,
 *   data?: Array<{
 *     id: number,
 *     union_id: number,
 *     name: string,
 *     description: string,
 *     email: string,
 *     address: string,
 *     website: string,
 *     management: Array<Object>
 *   }>,
 *   message?: string
 * }} - Result of the operation (status with either data on success or message on failure).
 */
export const getAllAssociations = async (realm: string): Promise<any> => {
	try {
		const union = await getUnionByRealmName(realm);
		if (union) {
			const associations = await AssociationModel.query().whereExists(
				UnionModel.query()
					.whereColumn("id", "development.associations.union_id")
					.andWhere("realm", realm)
			);
			return { status: 200, data: associations };
		}
		return { status: 404, message: "Resource does not exist" };
	} catch (error) {
		console.error("Error: ", error);
		return { status: 500, message: "Internal server error" };
	}
};

/**
 * Retrieves a specific association by ID for a given realm/union.
 *
 * @param {string} realm - The name of the realm.
 * @param {number} associationId - The ID of the association to retrieve.
 * @returns {{
 *   status: number,
 *   data?: {
 *     id: number,
 *     union_id: number,
 *     name: string,
 *     description: string,
 *     email: string,
 *     address: string,
 *     website: string,
 *     management: Array<Object>
 *   },
 *   message?: string
 * }} - Result of the operation (status with either data on success or message on failure).
 */
export const getAssociation = async (realm: string, associationId: number): Promise<any> => {
	try {
		if (!Number.isInteger(Number(associationId))) {
			return { status: 400, message: "Invalid ID" };
		}
		const association = await AssociationModel.query()
			.where({ id: associationId })
			.whereExists(
				UnionModel.query()
					.whereColumn("id", "development.associations.union_id")
					.andWhere("realm", realm)
			)
			.first();

		if (!association) {
			return { status: 404, message: "Resource does not exist" };
		}
		return { status: 200, data: association };
	} catch (error) {
		console.error("Error: ", error);
		return { status: 500, message: "Internal server error" };
	}
};

/**
 * Retrieves the users associated with a specific association by ID for a given realm/union.
 *
 * @param {string} realm - The name of the realm.
 * @param {number} associationId - The ID of the association to retrieve the users for.
 * @returns {{
 *   status: number,
 *   data?: Array<{
 *     id: string,
 *     username: string,
 *     emailVerified: boolean,
 *     email: string,
 *     firstName: string,
 *     lastName: string,
 *     createdTimestamp: number
 *   }>,
 *   message?: string
 * }} - Result of the operation (status with either data on success or message on failure).
 */
export const getUsersOfAssociation = async (realm: string, associationId: number): Promise<any> => {
	try {
		if (!Number.isInteger(Number(associationId))) {
			return { status: 400, message: "Invalid ID" };
		}

		const association = await AssociationModel.query()
			.where({ id: associationId })
			.whereExists(
				UnionModel.query()
					.whereColumn("id", "development.associations.union_id")
					.andWhere("realm", realm)
			)
			.first();

		if (!association) {
			return { status: 404, message: "Resource does not exist" };
		}
		const users = await keycloakGroupServices.getUsersOfGroup(realm, association.name);

		return { status: 200, data: users };
	} catch (error) {
		console.error("Error: ", error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		}
		return { status: 500, message: "Internal server error" };
	}
};

/**
 * Edits an existing association in the database and updates the corresponding group in Keycloak.
 *
 * @param {string} realm - The name of the realm.
 * @param {number} associationId - The ID of the association to be edited.
 * @param {object} associationData - Updated data for the association.
 * @param {string} associationData.name - The updated name of the association.
 * @param {string} associationData.description - The updated description of the association.
 * @param {string} associationData.email - The updated email of the association.
 * @param {string} associationData.address - The updated address of the association.
 * @param {string} associationData.website - The updated website of the association.
 * @param {Array<Object>} associationData.management - The updated list of management persons of the association.
 * @param {string} associationData.management[].name - The name of the updated management person.
 * @param {string} associationData.management[].email - The email of the updated management person.
 * @param {string} associationData.management[].role - The role of the updated management person.
 * @returns {{
 *   status: number,
 *   data?: {
 *     id: number,
 *     union_id: number,
 *     name: string,
 *     description: string,
 *     email: string,
 *     address: string,
 *     website: string,
 *     management: Array<Object>
 *   },
 *   message?: string
 * }} - Result of the operation (status with either data on success or message on failure).
 */
export const editAssociation = async (
	realm: string,
	associationId: number,
	associationData: any
): Promise<any> => {
	try {
		if (!Number.isInteger(Number(associationId))) {
			return { status: 400, message: "Invalid ID" };
		}

		if (!associationDataValidator(associationData)) {
			return { status: 400, message: "Invalid request" };
		}

		const result = await transaction(AssociationModel.knex(), async (trx) => {
			const existingAssociation = await AssociationModel.query(trx).findById(associationId);

			if (!existingAssociation) {
				return { status: 404, message: "Resource does not exist" };
			}

			const associationWithNewName = await AssociationModel.query(trx).findOne({
				name: associationData.name
			});

			if (associationWithNewName && associationWithNewName.id !== Number(associationId)) {
				return {
					status: 409,
					message: `Association with given name already exists`
				};
			}

			const updatedAssociation = await AssociationModel.query(trx).patchAndFetchById(
				associationId,
				{
					name: associationData.name,
					description: associationData.description,
					email: associationData.email,
					management: associationData.management,
					address: associationData.address,
					website: associationData.website
				}
			);

			try {
				await keycloakGroupServices.updateKeycloakGroup(realm, existingAssociation.name, {
					name: associationData.name
				});
			} catch (error) {
				await trx.rollback();
				throw error;
			}

			return { status: 200, data: updatedAssociation };
		});

		if (!result) {
			return { status: 404, message: "Resource does not exist" };
		}
		return result;
	} catch (error) {
		console.error("Error: ", error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		}
		return { status: 500, message: "Internal server error" };
	}
};

/**
 * Deletes an existing association from the database and removes the corresponding group from Keycloak.
 *
 * @param {string} realm - The name of the realm.
 * @param {number} associationId - The ID of the association to be deleted.
 * @returns {{
 *   status: number,
 *   data?: {
 *     id: number,
 *     union_id: number,
 *     name: string,
 *     description: string,
 *     email: string,
 *     address: string,
 *     website: string,
 *     management: Array<Object>
 *   },
 *   message?: string
 * }} - Result of the operation (status with either data on success or message on failure).
 */
export const deleteAssociation = async (realm: string, associationId: number): Promise<any> => {
	try {
		if (!Number.isInteger(Number(associationId))) {
			return { status: 400, message: "Invalid ID" };
		}

		const result = await transaction(AssociationModel.knex(), async (trx) => {
			const deletedAssociation = await AssociationModel.query(trx)
				.deleteById(associationId)
				.returning("*")
				.first();

			if (!deletedAssociation?.name) {
				return { status: 404, message: "Resource does not exist" };
			}

			try {
				await keycloakGroupServices.deleteGroupFromKeycloak(realm, deletedAssociation.name);
			} catch (error) {
				await trx.rollback();
				throw error;
			}

			return { status: 200, data: deletedAssociation };
		});

		if (!result) {
			return { status: 404, message: "Resource does not exist" };
		}
		return result;
	} catch (error) {
		console.error("Error: ", error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		}
		return { status: 500, message: "Internal server error" };
	}
};

/**
 * Retrieves an association from the database based on its name.
 *
 * @param {string} associationName - The name of the association to retrieve.
 * @returns {{
 *   id: number,
 *   union_id: number,
 *   name: string,
 *   description: string,
 *   email: string,
 *   address: string,
 *   website: string,
 *   management: Array<Object>
 * } | null} - The retrieved association or null if not found.
 */
export const getAssociationByName = async (associationName: string): Promise<any> => {
	try {
		const query = await AssociationModel.query().where("name", associationName);
		if (!query || query.length === 0) {
			return null;
		}
		return query[0];
	} catch (error) {
		console.error("Error: ", error);
		return null;
	}
};
