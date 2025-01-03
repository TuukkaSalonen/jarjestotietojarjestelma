import "dotenv/config";
import axios from "axios";
import { getClientByClientId } from "./clientServices.js";
import { getAdminAccessToken } from "../utils/authentication.js";

const keycloakBaseUrl = process.env.KEYCLOAK_URL ?? "http://keycloak:8080";

/**
 * CURRENTLY NOT IN USE
 *
 * Retrieves roles associated with a specific client from the specified Keycloak realm using the admin access token.
 *
 * @param {string} realmName - The Keycloak realm name.
 * @param {string} clientId - The client ID for which to retrieve roles.
 * @returns {Array} Returns an array of roles associated with the client.
 * @throws {Error} - Will throw an error if there's an issue with the Keycloak API request.
 */
export const getRolesByClientId = async (realmName: string, clientId: string): Promise<any> => {
	try {
		const client = await getClientByClientId(realmName, clientId);
		const token = await getAdminAccessToken(realmName);
		const response = await axios.request({
			method: "get",
			url: `${keycloakBaseUrl}/admin/realms/${realmName}/clients/${client[0].id}/roles`,
			headers: {
				"Content-Type": "application/x-www-form-urlencoded",
				Authorization: "bearer " + token
			}
		});
		// console.log("Response:", JSON.stringify(response.data));
		return response.data;
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Retrieves all roles from the specified Keycloak realm using the admin access token.
 *
 * @param {string} realmName - The Keycloak realm name.
 * @returns {Array} Returns an array of all roles in the realm.
 * @throws {Error} - Will throw an error if there's an issue with the Keycloak API request.
 */
export const getAllRoles = async (realmName: string): Promise<any> => {
	try {
		const token = await getAdminAccessToken(realmName);
		const response = await axios.request({
			method: "get",
			url: `${keycloakBaseUrl}/admin/realms/${realmName}/roles`,
			headers: {
				"Content-Type": "application/x-www-form-urlencoded",
				Authorization: "bearer " + token
			}
		});
		// console.log("Response:", JSON.stringify(response.data));
		return response.data;
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Creates a new role in Keycloak.
 *
 * @param {string} realmName - Keycloak realm name.
 * @param {string} newRole - New role name.
 * @returns {Object} Returns role object.
 * @throws {Error} - Will throw an error if there's an issue with the Keycloak API request.
 */
export const addNewRole = async (realmName: string, newRole: string): Promise<any> => {
	try {
		const token = await getAdminAccessToken(realmName);
		console.log(newRole);
		const response = await axios.request({
			method: "post",
			url: `${keycloakBaseUrl}/admin/realms/${realmName}/roles/`,
			headers: {
				"Content-Type": "application/json",
				Authorization: "bearer " + token
			},
			data: newRole
		});
		// console.log("Response:", JSON.stringify(response.data));
		return response.data;
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Deletes role by name in Keycloak.
 *
 * @param {string} realmName - Keycloak realm name.
 * @param {string} roleName - Role name.
 * @returns {Object} Returns role object.
 * @throws {Error} - Will throw an error if there's an issue with the Keycloak API request.
 */
export const deleteRoleByName = async (realmName: string, roleName: string): Promise<any> => {
	try {
		const token = await getAdminAccessToken(realmName);
		const response = await axios.request({
			method: "delete",
			url: `${keycloakBaseUrl}/admin/realms/${realmName}/roles/${roleName}`,
			headers: {
				"Content-Type": "application/x-www-form-urlencoded",
				Authorization: "bearer " + token
			}
		});
		// console.log("Response:", JSON.stringify(response.data));
		return response.data;
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Retrives the id of a role by name in Keycloak.
 *
 * @param {string} realmName - Keycloak realm name.
 * @param {string} roleName - Role name.
 * @returns {id | Null} - Returns role id or null if not found.
 * @throws {Error} - Will throw an error if there's an issue with the Keycloak API request.
 */
export const getRoleIdByName = async (realmName: string, roleName: string): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realmName);
		const response = await axios.request({
			method: "get",
			url: `${keycloakBaseUrl}/admin/realms/${realmName}/roles?search=${roleName}`,
			headers: {
				Authorization: "Bearer " + adminAccessToken
			}
		});
		if (response.data[0] === undefined || response.data[0] === null) {
			return null;
		}
		return response.data[0].id;
	} catch (error) {
		console.error(error);
		throw error;
	}
};
