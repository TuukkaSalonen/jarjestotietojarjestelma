import "dotenv/config";
import * as userServices from "../services/userServices.js";
import { failureHandler } from "../utils/responseHandler.js";
import { userDataValidator } from "../utils/validation.js";

export const getAllUsers = async (req, res, next): Promise<any> => {
	try {
		const result = await userServices.getAllUsers(req.params.realm);
		res.status(200).json(result);
	} catch (error) {
		failureHandler(res, error);
	}
};

export const getUser = async (req, res, next): Promise<any> => {
	try {
		const result = await userServices.getUser(req.params.realm, req.params.userName);
		res.status(result.status).json(result.data || { message: result.message });
	} catch (error) {
		failureHandler(res, error);
	}
};

export const getCurrentUser = async (req, res, next): Promise<any> => {
	try {
		if (req.user) {
			const result = await userServices.getCurrentUser(req.params.realm, req.user);
			res.status(result.status).json(result.data);
		} else {
			// No user is logged in, return 200 status code with an empty user
			res.status(200).json({});
		}
	} catch (error) {
		failureHandler(res, error);
	}
};

export const createUser = async (req, res, next): Promise<any> => {
	try {
		const userData = req.body;

		if (!userDataValidator(userData)) {
			res.status(400).json({ message: "Invalid request" });
			return;
		}
		userData.enabled = true;

		const result = await userServices.createUser(req.params.realm, userData);
		res.status(result.status).json(result.data || { message: result.message });
	} catch (error) {
		failureHandler(res, error);
	}
};

export const editUser = async (req, res, next): Promise<any> => {
	try {
		const userData = req.body;
		userData.username = req.params.userName;

		if (!userDataValidator(userData)) {
			res.status(400).json({ message: "Invalid request" });
			return;
		}
		const result = await userServices.editUser(req.params.realm, userData);

		res.status(result.status).json(result.data || { message: result.message });
	} catch (error) {
		failureHandler(res, error);
	}
};

// Needs still validation on what roles can be added
// Also, who can give what roles?
export const addRoleToUser = async (req, res, next): Promise<any> => {
	try {
		const result = await userServices.addKeycloakRoleToUser(
			req.params.realm,
			req.params.userName,
			req.params.roleName
		);
		if (result.status === 204) {
			res.status(204).end();
			return;
		}
		res.status(result.status).json({ message: result.message });
	} catch (error) {
		failureHandler(res, error);
	}
};

export const removeRoleFromUser = async (req, res, next): Promise<any> => {
	try {
		const result = await userServices.removeKeycloakRoleFromUser(
			req.params.realm,
			req.params.userName,
			req.params.roleName
		);
		if (result.status === 204) {
			res.status(204).end();
			return;
		}
		res.status(result.status).json({ message: result.message });
	} catch (error) {
		failureHandler(res, error);
	}
};

export const addUserToAssociation = async (req, res, next): Promise<any> => {
	try {
		const result = await userServices.addUserToAssociation(
			req.params.realm,
			req.params.userName,
			req.params.associationName
		);
		if (result.status === 204) {
			res.status(204).end();
			return;
		}
		res.status(result.status).json({ message: result.message });
	} catch (error) {
		failureHandler(res, error);
	}
};

export const removeUserFromAssociation = async (req, res, next): Promise<any> => {
	try {
		const result = await userServices.removeUserFromAssociation(
			req.params.realm,
			req.params.userName
		);
		if (result.status === 204) {
			res.status(204).end();
			return;
		}
		res.status(result.status).json({ message: result.message });
	} catch (error) {
		failureHandler(res, error);
	}
};

export const softDeleteUser = async (req, res, next): Promise<any> => {
	try {
		const result = await userServices.softDeleteUser(req.params.realm, req.params.userName);

		if (result.status === 204) {
			res.status(204).end();
			return;
		}
		res.status(result.status).json({ message: result.message });
	} catch (error) {
		failureHandler(res, error);
	}
};

export const hardDeleteAllDisabledUsers = async (req, res, next): Promise<any> => {
	try {
		const result = await userServices.hardDeleteAllDisabledUsers(req.params.realm);

		if (result.status === 204) {
			res.status(204).end();
			return;
		}
		res.status(result.status).json({ message: result.message });
	} catch (error) {
		failureHandler(res, error);
	}
};
