import "dotenv/config";
import { verifyUserAccessToken } from "./authentication.js";
import type express from "express";

/**
 * Handles authentication and authorization for creating new resources.
 * NOT IN USE -> DELETE?
 *
 * @param {string} realm - The name of the realm.
 * @param {string} role - The required role for creating new resources.
 * @param {express.Request} req - The Express request object.
 * @param {express.Response} res - The Express response object.
 *
 * @returns {boolean} - Resolves to true if authentication and authorization are successful, otherwise false.
 */
export const authenticationHandler = async (
	realm: string,
	role: string,
	req: express.Request,
	res: express.Response
): Promise<boolean> => {
	try {
		if (req.headers.authorization === undefined) {
			res.status(401).json({ message: "Authorization is invalid" });
			return false;
		} else {
			const userIntrospectionData = await verifyUserAccessToken(realm, req.headers.authorization);
			if (userIntrospectionData === null) {
				res.status(401).json({ message: "Authorization is invalid" });
				return false;
			}
			// Check that user has needed role for creating new resources (UNION ADMIN?)
			if (!userHasRole(userIntrospectionData, role)) {
				res.status(403).json({ message: "Authorization insufficient" });
				return false;
			}
			return true;
		}
	} catch (error) {
		console.log(error);
		throw error;
	}
};

/**
 * Checks if a user has a specific role based on introspection data.
 * NOT IN USE -> DELETE?
 *
 * @param {object} introspectionData - The introspection data of the user.
 * @param {string} role - The role to check for.
 *
 * @returns {boolean} - Returns true if the user has the specified role, otherwise false.
 */
export const userHasRole = (introspectionData: any, role: string): any => {
	return introspectionData.realm_access?.roles.includes(role);
};

// prettier-ignore
/**
 * Middleware that checks if requesting user is authenticated.
 * Optionally checks if the requesting user has any of the roles in {@link roles}.
 * If no list of roles is provided then this middleware only checks the user authentication.
 * @param {string[]} roles - List of accepted roles.
 */
export const checkAuthentication = (
	roles: string[] = []
	): ((req: any, res: any, next: any) => void) => {

	return (req, res, next): void => {

		console.info("this route is protected")

		// First check that requesting user is authenticated.
		if (!req.isAuthenticated()) {
			console.error("request was not made by an authenticated user");
			if (!req.user) {
				console.error("req.user is undefined");
			}
			res.status(401).end("User is not authenticated. Redirect user to /auth/:realm.");
			return;
		}

		// Pass forward if no roles were requested.
		if (roles.length === 0) {
			next();
			return;
		}

		// Check that requesting user has any of the requested roles.
		if (req.user?.roles) {
			console.info("user has roles: ", req.user.roles);
			console.info("user needs one of roles: ", roles);
			if (req.user.roles.some((role: string) => roles.includes(role))) {
				next();
			} else {
				res.status(403).end("User does not have sufficient authorization.");
			}
		} else {
			console.error("user or user.roles wasn't included in the request");
			res.status(500).end("user or user.roles wasn't included in the request");
		}
	};
};
