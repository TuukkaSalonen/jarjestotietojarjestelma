import "dotenv/config";
import axios from "axios";
import { getAdminAccessToken } from "../utils/authentication.js";

const keycloakBaseUrl = process.env.KEYCLOAK_URL ?? "http://keycloak:8080";

/**
 * Retrieves all groups from Keycloak for a specific realm.
 *
 * @param {string} realm - The name of the realm to retrieve groups from.
 * @returns {Array<{ id: string, name: string, path: string }>} - Array of groups in the realm.
 * @throws {Error} - Will throw an error if there's an issue with the Keycloak API request.
 */
export const getAllGroups = async (realm: string): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		const response = await axios.request({
			method: "get",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/groups`,
			headers: {
				"Content-Type": "application/json",
				Authorization: "Bearer " + adminAccessToken
			}
		});
		return response.data;
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Retrieves details of a specific group from Keycloak within a given realm.
 *
 * @param {string} realm - The name of the realm to retrieve the group from.
 * @param {string} groupName - The name of the group to retrieve.
 * @returns {{
 *   id: string,
 *   name: string,
 *   path: string,
 * }} - Details of the requested group.
 * @throws {Error} - Will throw an error if there's an issue with the Keycloak API request.
 */
export const getGroup = async (realm: string, groupName: string): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		const response = await axios.request({
			method: "get",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/groups?search=${groupName}`,
			headers: {
				Authorization: "Bearer " + adminAccessToken
			}
		});
		return response.data[0];
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Adds a new group to Keycloak within a specified realm.
 *
 * @param {string} realm - The name of the realm where the group should be added.
 * @param {object} groupData - Data for the new group.
 * @param {string} groupData.name - The name of the new group.
 * @param {string} [groupData.path] - The path of the new group (optional).
 * @throws {Error} - Will throw an error if there's an issue with the Keycloak API request.
 */
export const addGroupToKeycloak = async (realm: string, groupData: any): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		await axios.request({
			method: "post",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/groups`,
			headers: {
				"Content-Type": "application/json",
				Authorization: "Bearer " + adminAccessToken
			},
			data: groupData
		});
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Retrieves the ID of a Keycloak group by its name within a specified realm.
 *
 * @param {string} realm - The name of the realm where the group is located.
 * @param {string} groupName - The name of the group for which to retrieve the ID.
 * @returns {string | null} - The ID of the group if found, or null if the group does not exist.
 * @throws {Error} - Will throw an error if there's an issue with the Keycloak API request.
 */
export const getGroupIdByName = async (realm: string, groupName: string): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		const response = await axios.request({
			method: "get",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/groups?search=${groupName}`,
			headers: {
				Authorization: "Bearer " + adminAccessToken
			}
		});
		if (response.data[0] === undefined || response.data[0] === null) {
			return null;
		}
		return response.data[0].id;
	} catch (error) {
		console.log(error);
		throw error;
	}
};

/**
 * Deletes a Keycloak group by its name within a specified realm.
 *
 * @param {string} realm - The name of the realm where the group is located.
 * @param {string} groupName - The name of the group to be deleted.
 * @throws {Error} - Will throw an error if there's an issue with obtaining the group ID or the Keycloak API request.
 */
export const deleteGroupFromKeycloak = async (realm: string, groupName: string): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		const groupId = await getGroupIdByName(realm, groupName);
		await axios.request({
			method: "delete",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/groups/${groupId}`,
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
 * Updates a Keycloak group by its name within a specified realm.
 *
 * @param {string} realm - The name of the realm where the group is located.
 * @param {string} groupName - The name of the group to be updated.
 * @param {object} groupData - The data with which to update the group.
 * @param {string} groupData.name - The updated name of the new group.
 * @param {string} [groupData.path] - The updated path of the new group (optional).
 * @throws {Error} - Will throw an error if there's an issue with obtaining the group ID or the Keycloak API request.
 */
export const updateKeycloakGroup = async (
	realm: string,
	groupName: string,
	groupData: any
): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		const groupId = await getGroupIdByName(realm, groupName);
		await axios.request({
			method: "put",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/groups/${groupId}`,
			headers: {
				Authorization: "Bearer " + adminAccessToken
			},
			data: groupData
		});
	} catch (error) {
		console.error(error);
		throw error;
	}
};

/**
 * Retrieves enabled users belonging to a Keycloak group within a specified realm.
 *
 * @param {string} realm - The name of the realm where the group is located.
 * @param {string} groupName - The name of the group whose users are to be retrieved.
 * @returns {Array<{
 *   id: string,
 *   username: string,
 *   emailVerified: boolean,
 *   email: string,
 *   firstName: string,
 *   lastName: string,
 *   createdTimestamp: number
 * }>} - An array of user objects containing specified properties.
 * @throws {Error} - Will throw an error if there's an issue with obtaining the group ID or the Keycloak API request.
 */
export const getUsersOfGroup = async (realm: string, groupName: string): Promise<any> => {
	try {
		const adminAccessToken = await getAdminAccessToken(realm);
		const groupId = await getGroupIdByName(realm, groupName);
		const response = await axios.request({
			method: "get",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/groups/${groupId}/members`,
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
