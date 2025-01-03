import UnionModel from "../models/unionModel.js";

/**
 * Retrieves an union based on the specified realm name.
 *
 * @param {string} realm - The realm name to query.
 * @returns {{
 *   id: number;
 *   union_name: string;
 *   union_website_url: string;
 *   chairperson: string;
 *   email: string;
 *   realm: string;
 * } | null} - The retrieved union or null if not found.
 */
export const getUnionByRealmName = async (realm: string): Promise<any> => {
	try {
		const query = await UnionModel.query().where("realm", realm);
		if (!query || query.length === 0) {
			return null;
		}
		return query[0];
	} catch (error) {
		console.error("Error: ", error);
		return null;
	}
};

/**
 * Retrieves a union based on the specified union name.
 *
 * @param {string} unionName - The name of the union to query.
 * @returns {{
 *   id: number;
 *   union_name: string;
 *   union_website_url: string;
 *   chairperson: string;
 *   email: string;
 *   realm: string;
 * } | null} - The retrieved union or null if not found.
 */
export const getUnionByName = async (unionName: string): Promise<any> => {
	try {
		const query = await UnionModel.query().where("union_name", unionName);
		if (!query || query.length === 0) {
			return null;
		}
		return query[0];
	} catch (error) {
		console.error("Error: ", error);
		return null;
	}
};
