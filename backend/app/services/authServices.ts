import axios from "axios";
import passport from "passport";
import "dotenv/config";
import { getClient } from "../utils/authentication.js";

export const handleLoginCallback = async (req, res, next): Promise<void> => {
	passport.authenticate("oidc", (err, user, info) => {
		console.info("reached auth/callback");

		if (err) {
			throw new Error(`Error inside login callback: ${err}`);
		}

		if (!user) {
			console.warn("User not found.");
			return res.status(401).end("User is not authenticated.");
		}

		req.logIn(user, (loginErr) => {
			if (loginErr) {
				throw new Error(`Error during login: ${loginErr}`);
			}

			// Log user info here
			console.info("User info:", user);

			// Redirect to the success URL with some user info.
			res.redirect(
				`http://localhost:5173?username=${user.username}&association=${user.association}&roles=${user.roles}`
			);
		});
	})(req, res, next);
};

export const logout = async (req, res, next): Promise<void> => {
	try {
		const client = await getClient();
		const clientId = client.client_id;
		const clientSecret = client.client_secret;

		const refreshToken = req.session.passport.user.refreshToken;

		// TODO: Get realm name from client.
		const realmName = "jtj_dev_keycloak";
		const realmUrl = "http://keycloak:8080";
		const realmUrlWithRealm = `${realmUrl}//realms/${realmName}`;
		const logoutUrl = `${realmUrlWithRealm}/protocol/openid-connect/logout`;

		const logoutData = new URLSearchParams();
		logoutData.append("client_id", clientId);
		logoutData.append("client_secret", clientSecret);
		logoutData.append("refresh_token", refreshToken);

		await axios.post(logoutUrl, logoutData, {
			headers: {
				"Content-Type": "application/x-www-form-urlencoded"
			}
		});

		req.logout((err) => {
			if (err) {
				console.error(`Error during logout: ${err}`);
				return res.status(500).end("Error logging out user.");
			}

			res.redirect("http://localhost:5173");
		});
	} catch (err) {
		console.error(`Error during logout: ${err}`);
		res.status(500).end("Error logging out user.");
	}
};
