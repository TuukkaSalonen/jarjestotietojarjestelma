import "dotenv/config";
import axios from "axios";
import { getAdminAccessToken } from "../utils/authentication.js";

const keycloakBaseUrl = process.env.KEYCLOAK_URL ?? "http://keycloak:8080/";

/**
 * CURRENTLY NOT IN USE
 *
 * Retrieves client information by client ID from the specified Keycloak realm using the admin access token.
 *
 * @param {string} realm - The Keycloak realm name.
 * @param {string} clientId - The client ID of the desired client.
 * @returns {Promise<Object>} A promise that resolves to the client information, or rejects with an error.
 */
export const getClientByClientId = async (realm: string, clientId: string): Promise<any> => {
	try {
		const token = await getAdminAccessToken(realm);
		const response = await axios.request({
			method: "get",
			url: `${keycloakBaseUrl}/admin/realms/${realm}/clients`,
			headers: {
				"Content-Type": "application/x-www-form-urlencoded",
				Authorization: "bearer " + token
			},
			params: {
				clientId
			}
		});
		// console.log("Response from clients/", JSON.stringify(response.data));
		return response.data;
	} catch (error) {
		console.error("Error:", error);
	}
};
