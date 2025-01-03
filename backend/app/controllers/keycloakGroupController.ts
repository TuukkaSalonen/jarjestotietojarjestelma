// File not in use at the moment and overall outdated. Here if needed later.

import "dotenv/config";
import { authenticationHandler } from "../utils/authenticationHandler.js";
import * as groupServices from "../services/keycloakGroupServices.js";
import { failureHandler } from "../utils/responseHandler.js";

const env = process.env;

// Returns a list of group json objects from keycloak
export const getGroups = async (req, res, next): Promise<any> => {
	try {
		const groups = await groupServices.getAllGroups(req.params.realm);
		res.status(200).json(groups);
	} catch (error) {
		failureHandler(res, error);
	}
};

export const getGroup = async (req, res, next): Promise<any> => {
	try {
		const group = await groupServices.getGroup(req.params.realm, req.params.groupName);
		if (group === undefined) {
			res.status(404).json({ message: "Resource does not exist" });
			return;
		}
		res.status(200).json(group);
	} catch (error) {
		failureHandler(res, error);
	}
};

export const createGroup = async (req, res, next): Promise<any> => {
	try {
		const groupData = { name: req.params.groupName };
		if (!groupData.name) {
			res.status(400).json({ message: "Invalid request" });
			return;
		}
		// Verify users access token and required role
		const authorized = await authenticationHandler(
			req.params.realm,
			env.UNION_ADMIN ? env.UNION_ADMIN : "union_admin",
			req,
			res
		);
		if (!authorized) return;

		await groupServices.addGroupToKeycloak(req.params.realm, groupData);
		res.status(201).json({ message: "Group created successfully" });
	} catch (error) {
		failureHandler(res, error);
	}
};

export const deleteGroup = async (req, res, next): Promise<any> => {
	try {
		const groupName = req.params.groupName;
		if (!groupName) {
			res.status(400).json({ message: "Invalid request" });
			return;
		}
		// Verify users access token and required role
		const authorized = await authenticationHandler(
			req.params.realm,
			env.UNION_ADMIN ? env.UNION_ADMIN : "union_admin",
			req,
			res
		);
		if (!authorized) return;

		await groupServices.deleteGroupFromKeycloak(req.params.realm, groupName);
		res.status(204).end();
	} catch (error) {
		failureHandler(res, error);
	}
};

// Returns a list of user json objects
export const getUsersOfGroup = async (req, res, next): Promise<any> => {
	try {
		const groupName = req.params.groupName;
		if (!groupName) {
			res.status(400).json({ message: "Invalid request" });
			return;
		}
		const usersOfGroup = await groupServices.getUsersOfGroup(req.params.realm, groupName);
		res.status(200).json(usersOfGroup);
	} catch (error) {
		failureHandler(res, error);
	}
};
