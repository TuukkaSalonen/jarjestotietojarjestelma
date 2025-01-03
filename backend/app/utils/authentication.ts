import "dotenv/config";
import axios from "axios";
import { type Client, Issuer, Strategy } from "openid-client";
import passport from "passport";

const REALM = process.env.REALM_NAME;
const keycloakBaseUrl = process.env.KEYCLOAK_URL ?? "http://keycloak:8080";

let cachedClient: Client;

export const getClient = async (): Promise<any> => {
	// Do not print out detailed debug info in prod environment.
	let debugInfo = false;
	if (process.env.NODE_ENV === "development") {
		debugInfo = true;
	}

	// Return cached client if it was discovered already.
	if (cachedClient) {
		return cachedClient;
	}

	// Client wasn't discovered yet.
	try {
		const backendUrl = "http://localhost:3000";

		// Discovery url is 'service_name:port' even when keycloak's hostname is something else.
		const keycloakUrl = process.env.KEYCLOAK_URL
			? process.env.KEYCLOAK_URL
			: "http://keycloak:8080";

		debugInfo
			? console.info(`Discovering issuer from address: ${keycloakUrl}/realms/${REALM} ...`)
			: console.info("Discovering issuer...");
		const keycloakIssuer = await Issuer.discover(`${keycloakUrl}/realms/${REALM}`);

		debugInfo && keycloakIssuer
			? console.info(
					"Discovered issuer: ",
					keycloakIssuer.issuer /* , " ", keycloakIssuer.metadata */
			  )
			: console.info("Issuer discovered.");

		const redirectUri = `${backendUrl}/auth/callback`;
		const postLogoutRedirectUri = `${backendUrl}/auth/logout/callback`;

		const client = new keycloakIssuer.Client({
			client_id: `${process.env.CLIENT_ID}`,
			client_secret: `${process.env.CLIENT_SECRET}`,
			redirect_uris: [redirectUri],
			post_logout_redirect_uris: [postLogoutRedirectUri],
			response_types: ["code"]
		});

		cachedClient = client;
		return cachedClient;
	} catch (err) {
		console.error("ERROR: ", err);
	}
};

export const initPassportStrategy = async (): Promise<void> => {
	const client = await getClient();
	passport.use(
		"oidc",
		new Strategy({ client }, (tokenSet, userinfo, done) => {
			const claims = tokenSet.claims();
			const roles = claims.realm_access.roles;

			// Our app allows only one association for each user.
			const association: string = claims.group_membership?.[0] ? claims.group_membership[0] : "";

			// Check that the user belongs to some association.
			if (!association) {
				if (!roles.includes("union_admin")) {
					console.error("Error: user is not assigned to any association");
				}
			}

			const user = {
				id: userinfo.sub, // Is this used?
				username: userinfo.preferred_username,
				roles,
				association,
				refreshToken: tokenSet.refresh_token
			};
			return done(null, user);
		})
	);
	passport.serializeUser((user: any, done) => {
		if (process.env.NODE_ENV === "development") {
			// console.info("serialize user: ", user);
		}
		done(null, user);
	});
	passport.deserializeUser((user: any, done) => {
		if (process.env.NODE_ENV === "development") {
			// console.info("deserialize: ", user); // Log what's available in req.user.
		}
		done(null, user);
	});
};

// The request body for requesting admin access token to Keycloak's admin REST API.
const adminTokenConfig = (realmName: any = process.env.REALM_NAME): object => {
	return {
		method: "post",
		maxBodyLength: Infinity,
		url: `${keycloakBaseUrl}/realms/${realmName}/protocol/openid-connect/token`,
		headers: {
			"Content-Type": "application/x-www-form-urlencoded"
		},
		data: {
			client_id: process.env.CLIENT_ID,
			client_secret: process.env.CLIENT_SECRET,
			grant_type: "client_credentials"
		}
	};
};

let expiresIn: number = 0;
let tokenCreatedAt: number = 0;
let lastUsedToken: string;

// TODO: Investigate how to use logged in user's ID token for using Keycloak admin REST API.
// 			 That would be safer and need less requests.

// Get access token to Keycloak's admin REST API.
export const getAdminAccessToken = async (
	realmName: any = process.env.REALM_NAME
): Promise<any> => {
	try {
		// Check if a fresh access token is needed, use the latest token if not.
		// This can save a lot of API calls.
		// There's a 5 second safeguard if request comes just when the token is to expire.
		if ((Date.now() - tokenCreatedAt) / 1000 > expiresIn - 5) {
			console.info("Getting a new access token... from ", realmName);
			const response = await axios.request(adminTokenConfig(realmName));

			expiresIn = response.data.expires_in;
			lastUsedToken = response.data.access_token;
			tokenCreatedAt = Date.now();

			return response.data.access_token;
		} else {
			console.info("Using old access token.");
			return lastUsedToken;
		}
	} catch (error) {
		console.error("Error when requesting a new token to access Keycloak's admin REST API: ", error);
		throw error;
	}
};

// TODO: Remove?
const basicTokenConfig = (clientId: string, username: string, password: string): object => {
	return {
		method: "post",
		maxBodyLength: Infinity,
		url: `${keycloakBaseUrl}/realms/${REALM}/protocol/openid-connect/token`,
		headers: {
			"Content-Type": "application/x-www-form-urlencoded"
		},
		data: {
			client_id: clientId,
			username,
			password,
			grant_type: "password"
		}
	};
};

// Config for requesting user token verification
const verifyUserTokenConfig = (
	realmName: any = process.env.REALM_NAME,
	accessToken: string
): object => {
	return {
		method: "post",
		maxBodyLength: Infinity,
		url: `${keycloakBaseUrl}/realms/${realmName}/protocol/openid-connect/token/introspect`,
		headers: {
			"Content-Type": "application/x-www-form-urlencoded"
		},
		data: {
			token: accessToken,
			client_id: process.env.CLIENT_ID,
			client_secret: process.env.CLIENT_SECRET
		}
	};
};

// TODO: Remove?
export const getBasicAccessToken = async (
	clientId: string,
	username: string,
	password: string
): Promise<any> => {
	try {
		const response = await axios.request(basicTokenConfig(clientId, username, password));
		// console.log("Response:", JSON.stringify(response.data));
		return response.data.access_token;
	} catch (error) {
		console.error("Error:", error);
	}
};

// Verifies users access token is currently active and returns the token data or null
export const verifyUserAccessToken = async (
	realmName: string,
	accessToken: string
): Promise<any> => {
	try {
		const tokenWithoutBearer = accessToken.replace("Bearer ", "");
		const introspectionResponse = await axios.request(
			verifyUserTokenConfig(realmName, tokenWithoutBearer)
		);
		return introspectionResponse.data.active ? introspectionResponse.data : null;
	} catch (error) {
		console.error("Error:");
		throw error;
	}
};
