import "dotenv/config";
import axios from "axios";
import { transaction } from "objection";
import { getAdminAccessToken } from "../utils/authentication.js";
import { getGroupIdByName } from "../services/keycloakGroupServices.js";
import { getRoleIdByName } from "../services/roleServices.js";
import { getUnionByRealmName } from "./unionServices.js";
import { getAssociationByName } from "./associationServices.js";
import AssociationModel from "../models/associationModel.js";
import UserModel from "../models/userModel.js";

const keycloakBaseUrl = process.env.KEYCLOAK_URL ?? "http://keycloak:8080";

/**
 * Retrieves all enabled users within a specified realm from Keycloak.
 *
 * @param {string} realm - The name of the realm where users are to be retrieved.
 * @returns {Array<{
 *   id: string,
 *   username: string,
 *   emailVerified: boolean,
 *   email: string,
 *   firstName: string,
 *   lastName: string,
 *   createdTimestamp: number
 * }>} - An array of user objects containing specified properties.
 * @throws {Error} - Will throw an error if there's an issue with the Keycloak API request.
 */
export const getAllUsers = async (realm: string): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		const response = await axios.request({
			method: "get",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/users`,
			headers: {
				"Content-Type": "application/json",
				Authorization: "Bearer " + adminAccessToken
			}
		});
		const enabledUsers = response.data.filter((user) => user.enabled);
		return enabledUsers;
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Retrieves user details, including association information, within a specified realm.
 *
 * @param {string} realm - The name of the realm where the user is located.
 * @param {string} userName - The username of the user to retrieve.
 * @returns {{
 *   status: number,
 *   data?: {
 *     id: string,
 *     username: string,
 *     emailVerified: boolean,
 *     email: string,
 *     firstName: string,
 *     lastName: string,
 *     createdTimestamp: number,
 *     association: {
 *       id?: number,
 *       name?: string
 *     }
 *   },
 *   message?: string
 * }} - Result of the operation (status with either user data on success or message on failure).
 * @throws {Error} - Will throw an error if there's issues with Keycloak API requests or db queries.
 */
export const getUser = async (realm: string, userName: string): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		const userId = await getUserIdByName(realm, userName);
		const response = await axios.request({
			method: "get",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/users/${userId}`,
			headers: {
				"Content-Type": "application/json",
				Authorization: "Bearer " + adminAccessToken
			}
		});
		if (!response.data?.enabled) {
			return { status: 404, message: "Resource does not exist" };
		}
		const userData = response.data;
		const userAssociation = await getAssociationOfUser(realm, userName);
		if (!userAssociation || Object.keys(userAssociation.data).length === 0) {
			userData.association = {};
		} else {
			userData.association = {
				id: userAssociation.data.id,
				name: userAssociation.data.name
			};
		}
		return { status: 200, data: userData };
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Retrieves details of the currently authenticated user, including association and roles.
 *
 * @param {string} realm - The name of the realm where the user is authenticated.
 * @param {object} user - Information about the authenticated user.
 * @param {string} user.username - The username of the authenticated user.
 * @param {Array<string>} user.roles - Roles assigned to the authenticated user.
 * @returns {{
 *   status: number,
 *   data?: {
 *     id: string,
 *     username: string,
 *     emailVerified: boolean,
 *     email: string,
 *     firstName: string,
 *     lastName: string,
 *     createdTimestamp: number,
 *     association: {
 *       id?: number,
 *       name?: string
 *     },
 *     roles?: Array<string>
 *   },
 *   message?: string
 * }} - Result of the operation (status with user data).
 * @throws {Error} - Will throw an error if there's an issue retrieving user data.
 */
export const getCurrentUser = async (realm: string, user: any): Promise<any> => {
	try {
		const userData = await getUser(realm, user.username);
		const userInfo = userData.data;
		userInfo.roles = user.roles;
		return { status: 200, data: userInfo };
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Creates a new user in Keycloak and in the database.
 * Also, on success, sends an email to the created user to reset their password.
 *
 * @param {string} realm - The name of the realm in Keycloak.
 * @param {object} userData - Data for the new user.
 * @param {string} userData.username - The username of the new user.
 * @param {string} userData.email - The email of the new user.
 * @param {string} userData.firstName - The first name of the new user.
 * @param {string} userData.lastName - The last name of the new user.
 * @returns {{
 *   status: number,
 *   data?: {
 *     id: string,
 *     username: string,
 *     email: string,
 *     firstName: string,
 *     lastName: string
 *   },
 *   message?: string
 * }} - Result of the operation (status with either user data on success or message on failure).
 * @throws {Error} - Will throw an error if there's an issue creating the user.
 */
export const createUser = async (realm: string, userData: any): Promise<any> => {
	let userId = null;
	try {
		const union = await getUnionByRealmName(realm);
		if (!union?.id) {
			return { status: 404, message: "Resource does not exist" };
		}

		const result = await transaction(UserModel.knex(), async (trx) => {
			const adminAccessToken = await getAdminAccessToken(realm);
			const response = await axios.request({
				method: "post",
				url: `${keycloakBaseUrl}/admin/realms/${realm}/users`,
				headers: {
					"Content-Type": "application/json",
					Authorization: "Bearer " + adminAccessToken
				},
				data: userData
			});

			userId = response.headers.location ? response.headers.location.split("/").pop() : null;

			if (!userId) {
				throw new Error("User creation failed.");
			}
			await UserModel.query(trx).insert({
				id: userId,
				union_id: union.id,
				association_id: null
			});

			try {
				await executeUserEmailActions(realm, userId, ["UPDATE_PASSWORD"]);
			} catch (error) {
				await trx.rollback();
				await deleteUserFromKeycloak(realm, userId);
				throw error;
			}
			userData.id = userId;
			return { status: 201, data: userData };
		});
		return result;
	} catch (error) {
		console.error(error);
		if (userId) {
			await deleteUserFromKeycloak(realm, userId);
		}
		throw error;
	}
};

/**
 * Edits an existing user in Keycloak and database.
 *
 * @param {string} realm - The name of the realm in Keycloak.
 * @param {object} userData - Updated data for the user.
 * @param {string} userData.username - The username of the user to be edited.
 * @param {string} userData.email - The updated email of the user.
 * @param {string} userData.firstName - The updated first name of the user.
 * @param {string} userData.lastName - The updated last name of the user.
 * @returns {{
 *   status: number,
 *   data?: {
 *     id: string,
 *     username: string,
 *     email: string,
 *     firstName: string,
 *     lastName: string
 *   },
 *   message?: string
 * }} - Result of the operation (status with either updated user data on success or message on failure).
 * @throws {Error} - Will throw an error if there's an issue editing the user.
 */
export const editUser = async (realm: string, userData: any): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		const userId = await getUserIdByName(realm, userData.username);
		if (!userId || (await isUserDisabled(userId))) {
			return { status: 404, message: "Resource does not exist" };
		}
		await axios.request({
			method: "put",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/users/${userId}`,
			headers: {
				"Content-Type": "application/json",
				Authorization: "Bearer " + adminAccessToken
			},
			data: userData
		});
		userData.id = userId;
		return { status: 200, data: userData };
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Adds a Keycloak role to a user in the specified realm.
 *
 * @param {string} realm - The name of the realm in Keycloak.
 * @param {string} userName - The username of the user to whom the role will be added.
 * @param {string} roleName - The name of the role to be added.
 * @returns {{
 *   status: number,
 *   message?: string
 * }} - Result of the operation (status on success with a message on failure).
 * @throws {Error} - Will throw an error if there's an issue adding the role to the user.
 */
export const addKeycloakRoleToUser = async (
	realm: string,
	userName: string,
	roleName: string
): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		const userId = await getUserIdByName(realm, userName);
		if (!userId || (await isUserDisabled(userId))) {
			return { status: 404, message: "Resource does not exist" };
		}
		const roleId = await getRoleIdByName(realm, roleName);
		const roleData = [{ id: roleId, name: roleName }];
		await axios.request({
			method: "post",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/users/${userId}/role-mappings/realm`,
			headers: {
				"Content-Type": "application/json",
				Authorization: "Bearer " + adminAccessToken
			},
			data: roleData
		});
		return { status: 204 };
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Removes a Keycloak role from a user in the specified realm.
 *
 * @param {string} realm - The name of the realm in Keycloak.
 * @param {string} userName - The username of the user from whom the role will be removed.
 * @param {string} roleName - The name of the role to be removed.
 * @returns {{
 *   status: number,
 *   message?: string
 * }} - Result of the operation (status on success with a message on failure).
 * @throws {Error} - Will throw an error if there's an issue removing the role from the user.
 */
export const removeKeycloakRoleFromUser = async (
	realm: string,
	userName: string,
	roleName: string
): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		const userId = await getUserIdByName(realm, userName);
		if (!userId || (await isUserDisabled(userId))) {
			return { status: 404, message: "Resource does not exist" };
		}
		const roleId = await getRoleIdByName(realm, roleName);
		const roleData = [{ id: roleId, name: roleName }];
		await axios.request({
			method: "delete",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/users/${userId}/role-mappings/realm`,
			headers: {
				"Content-Type": "application/json",
				Authorization: "Bearer " + adminAccessToken
			},
			data: roleData
		});
		return { status: 204 };
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Adds a user to the specified association in the Keycloak realm and database.
 *
 * @param {string} realm - The name of the realm in Keycloak.
 * @param {string} userName - The username of the user to be added to the association.
 * @param {string} groupName - The name of the association to which the user will be added.
 * @returns {{
 *   status: number,
 *   message?: string
 * }} - Result of the operation (status on success with a message on failure).
 * @throws {Error} - Will throw an error if there's an issue adding the user to the association.
 */
export const addUserToAssociation = async (
	realm: string,
	userName: string,
	groupName: string
): Promise<any> => {
	try {
		const result = await transaction(UserModel.knex(), async (trx) => {
			const association = await getAssociationByName(groupName);

			if (!association?.id) {
				return { status: 404, message: "Resource does not exist" };
			}

			const userId = await getUserIdByName(realm, userName);

			if (!userId || (await isUserDisabled(userId))) {
				return { status: 404, message: "Resource does not exist" };
			}

			const usersAssociation = await getAssociationOfUser(realm, userName);

			if (usersAssociation?.data?.name) {
				await removeUserFromKeycloakGroup(realm, userId, usersAssociation.data.name);
			}

			await UserModel.query(trx).patchAndFetchById(userId, {
				association_id: association.id
			});

			try {
				await addUserToKeycloakGroup(realm, userId, groupName);
			} catch (error) {
				await trx.rollback();
				throw error;
			}
			return { status: 204 };
		});
		return result;
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Adds a user to a Keycloak group within a specified realm.
 *
 * @param {string} realm - The name of the realm where the user and group exist.
 * @param {string} userId - The ID of the user to be added to the group.
 * @param {string} groupName - The name of the group to which the user will be added.
 * @throws {Error} - Will throw an error if there's an issue adding the user to the group.
 */
export const addUserToKeycloakGroup = async (
	realm: string,
	userId: string,
	groupName: string
): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		const groupId = await getGroupIdByName(realm, groupName);
		await axios.request({
			method: "put",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/users/${userId}/groups/${groupId}`,
			headers: {
				Authorization: "Bearer " + adminAccessToken
			}
		});
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Removes a user from an association, updating the association_id to null in the database
 * and removing the user from the corresponding Keycloak group.
 *
 * @param {string} realm - The name of the realm where the user and association exist.
 * @param {string} userName - The username of the user to be removed from the association.
 * @returns {{
 * 	 status: number,
 *   message?: string
 * }} - Result of the operation (status on success with a message on failure).
 * @throws {Error} - Will throw an error if there's an issue removing the user from the association.
 */
export const removeUserFromAssociation = async (realm: string, userName: string): Promise<any> => {
	try {
		const result = await transaction(UserModel.knex(), async (trx) => {
			const userId = await getUserIdByName(realm, userName);

			if (!userId || (await isUserDisabled(userId))) {
				return { status: 404, message: "Resource does not exist" };
			}

			const user = await UserModel.query(trx).patchAndFetchById(userId, {
				association_id: null
			});

			if (!user) {
				return { status: 404, message: "Resource does not exist" };
			}

			const association = await getAssociationOfUser(realm, userName);

			if (association?.data?.name) {
				try {
					await removeUserFromKeycloakGroup(realm, userId, association.data.name);
				} catch (error) {
					await trx.rollback();
					throw error;
				}
			}
			return { status: 204 };
		});
		return result;
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Removes a user from a Keycloak group within a specified realm.
 *
 * @param {string} realm - The name of the realm where the user and group exist.
 * @param {string} userId - The ID of the user to be removed from the group.
 * @param {string} groupName - The name of the Keycloak group from which the user is to be removed.
 * @throws {Error} - Will throw an error if there's an issue removing the user from the Keycloak group.
 */
export const removeUserFromKeycloakGroup = async (
	realm: string,
	userId: string,
	groupName: string
): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		const groupId = await getGroupIdByName(realm, groupName);
		await axios.request({
			method: "delete",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/users/${userId}/groups/${groupId}`,
			headers: {
				Authorization: "Bearer " + adminAccessToken
			}
		});
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Retrieves the ID of a Keycloak user by their username within a specified realm.
 *
 * @param {string} realm - The name of the realm where the user is located.
 * @param {string} userName - The username of the user for which to retrieve the ID.
 * @returns {string | null} - The user ID if found, or null if not found.
 * @throws {Error} - Will throw an error if there's an issue fetching the user ID.
 */
export const getUserIdByName = async (realm: string, userName: string): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		const response = await axios.request({
			method: "get",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/users?search=${encodeURIComponent(userName)}`,
			headers: {
				Authorization: "Bearer " + adminAccessToken
			}
		});
		const user = response.data.find((user) => user.username === userName);
		if (!user?.id) {
			return null;
		}
		return user.id;
	} catch (error) {
		console.log(error);
	}
};

/**
 * Retrieves the association details of a user within a specified realm.
 *
 * @param {string} realm - The name of the realm where the user is located.
 * @param {string} userName - The username of the user for which to retrieve the association details.
 * @returns {{
 *     status: number,
 *     data?: {
 *         id: number,
 *         union_id: number,
 *         name: string,
 *         description: string,
 *         email: string,
 *         address: string,
 *         website: string,
 *         management: Array<Object>,
 *     },
 *     message?: string
 * }} - Status with the association details if found, or with a message if not found.
 * @throws {Error} - Will throw an error if there's an issue fetching the association details.
 */
export const getAssociationOfUser = async (realm: string, userName: string): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		const userId = await getUserIdByName(realm, userName);
		if (!userId || (await isUserDisabled(userId))) {
			return { status: 404, message: "Resource does not exist" };
		}
		const groupsResponse = await axios.request({
			method: "get",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/users/${userId}/groups`,
			headers: {
				"Content-Type": "application/json",
				Authorization: "Bearer " + adminAccessToken
			}
		});
		if (groupsResponse.data.length === 0) {
			return { status: 200, data: {} };
		}
		const groupName = groupsResponse.data[0].name;

		const association = await AssociationModel.query().findOne({ name: groupName });

		return { status: 200, data: association };
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Soft deletes a user by disabling the user account in Keycloak and the user as disabled in the database.
 *
 * @param {string} realm - The name of the realm where the user is located.
 * @param {string} userName - The username of the user to be soft deleted.
 * @returns {{
 *     status: number,
 *     message?: string
 * }} - The result of the operation (status on success and with a message on failure).
 * @throws {Error} - Will throw an error if there's an issue during the process.
 */
export const softDeleteUser = async (realm: string, userName: string): Promise<any> => {
	try {
		const result = await transaction(UserModel.knex(), async (trx) => {
			const userId = await getUserIdByName(realm, userName);

			if (!userId || (await isUserDisabled(userId))) {
				return { status: 404, message: "Resource does not exist" };
			}

			const deletedUser = await UserModel.query(trx).patchAndFetchById(userId, { disabled: true });

			if (!deletedUser) {
				return { status: 404, message: "Resource does not exist" };
			}

			try {
				await editUser(realm, {
					username: userName,
					enabled: false
				});
			} catch (error) {
				await trx.rollback();
				throw error;
			}
			return { status: 204 };
		});
		return result;
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Hard deletes all users marked as disabled in the specified realm.
 *
 * @param {string} realm - The name of the realm where the users are located.
 * @returns {{
 *     status: number,
 *     message?: string
 * }} - The result of the operation (status on success and with a message on failure).
 * @throws {Error} - Will throw an error if there's an issue during the hard deletion process.
 */
export const hardDeleteAllDisabledUsers = async (realm: string): Promise<any> => {
	try {
		const result = await transaction(UserModel.knex(), async (trx) => {
			const union = await getUnionByRealmName(realm);
			if (!union?.id) {
				return { status: 404, message: "Resource does not exist" };
			}

			const disabledUsers = await UserModel.query(trx)
				.where("union_id", union.id)
				.where("disabled", true)
				.select("id");

			for (const user of disabledUsers) {
				const { id: userId } = user;

				try {
					await deleteUserFromKeycloak(realm, userId);
					await UserModel.query(trx).deleteById(userId);
				} catch (error) {
					await trx.rollback();
					throw error;
				}
			}
			return { status: 204 };
		});
		return result;
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Deletes a user from Keycloak in the specified realm.
 *
 * @param {string} realm - The name of the realm where the user is located.
 * @param {string} userId - The ID of the user to be deleted.
 * @throws {Error} - Will throw an error if there's an issue during the user deletion process.
 */
export const deleteUserFromKeycloak = async (realm: string, userId: string): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		await axios.request({
			method: "delete",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/users/${userId}`,
			headers: {
				Authorization: "Bearer " + adminAccessToken
			}
		});
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Checks if a user is marked as disabled.
 *
 * @param {string} userId - The ID of the user to check for disability.
 * @returns {boolean} - A boolean indicating whether the user is disabled.
 * @throws {Error} - Will throw an error if there's an issue during the process.
 */
export const isUserDisabled = async (userId: string): Promise<boolean> => {
	try {
		const user = await UserModel.query().findById(userId);
		return user ? user.disabled : false;
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Executes specified email actions for a user in a Keycloak realm.
 *
 * @param {string} realm - The name of the realm where the user belongs.
 * @param {string} userId - The ID of the user for whom to execute email actions.
 * @param {string[]} actions - An array of email actions to execute.
 * @throws {Error} - Will throw an error if there's an issue during the process.
 */
const executeUserEmailActions = async (
	realm: string,
	userId: string,
	actions: string[]
): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		await axios.request({
			method: "put",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/users/${userId}/execute-actions-email?redirect_uri=${encodeURIComponent(
				"http://localhost:5173"
			)}&client_id=jtj`,
			headers: {
				Authorization: "Bearer " + adminAccessToken,
				"Content-Type": "application/json"
			},
			data: actions
		});
	} catch (error) {
		console.error(error);
		throw error;
	}
};
