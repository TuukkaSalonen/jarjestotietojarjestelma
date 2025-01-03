import * as roleServices from "../services/roleServices.js";
import { failureHandler } from "../utils/responseHandler.js";

// Delete?
export const getRolesByClient = async (req, res, next): Promise<any> => {
	try {
		const realmName = req.params.realm;
		const clientId = req.params.clientId;
		const roleInfo = await roleServices.getRolesByClientId(realmName, clientId);
		res.json(roleInfo).status(200);
	} catch (error) {
		failureHandler(res, error);
	}
};

export const getRoles = async (req, res, next): Promise<any> => {
	try {
		const roleInfo = await roleServices.getAllRoles(req.params.realm);
		res.json(roleInfo).status(200);
	} catch (error) {
		console.log(error);
		failureHandler(res, error);
	}
};

export const addRole = async (req, res, next): Promise<any> => {
	try {
		console.info("trying to add new role ", req.body);
		const newRole = JSON.stringify({
			name: `${req.body.roleName}`,
			description: `${req.body.description}`,
			composite: true /* Doesn't work, but role is still turned automatically into a composite
							if more roles are added. IDs are also not shown in admin console? */
		});
		await roleServices.addNewRole(req.params.realm, newRole);
		/*
		TODO:
			- error handling for trying to add duplicates
		*/
		res.status(204).end();
	} catch (error) {
		failureHandler(res, error);
	}
};

export const deleteRole = async (req, res, next): Promise<any> => {
	try {
		await roleServices.deleteRoleByName(req.params.realm, req.params.roleName);
		res.status(204).end();
	} catch (error) {
		failureHandler(res, error);
	}
};

/*
TODO:
	- Composites management
*/
