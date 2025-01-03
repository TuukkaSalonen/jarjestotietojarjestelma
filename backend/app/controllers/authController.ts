import * as authServices from "../services/authServices.js";
import "dotenv/config";

export const loginCallback = async (req, res, next): Promise<void> => {
	try {
		await authServices.handleLoginCallback(req, res, next);
	} catch (err) {
		res.status(500).send(err);
	}
};

export const logout = async (req, res, next): Promise<void> => {
	try {
		await authServices.logout(req, res, next);
	} catch (err) {
		console.error(`Error logging out user: ${err}`);
		res.status(500).end("Error logging out user.");
	}
};
