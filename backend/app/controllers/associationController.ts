import * as associationServices from "../services/associationServices.js";

export const createAssociation = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;
	const associationData = req.body;

	const result = await associationServices.createAssociation(realm, associationData);

	res.status(result.status).json(result.data || { message: result.message });
};

export const getAllAssociations = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;

	const result = await associationServices.getAllAssociations(realm);

	res.status(result.status).json(result.data || { message: result.message });
};

export const getAssociation = async (req, res, next): Promise<any> => {
	const { realm, associationId } = req.params;

	const result = await associationServices.getAssociation(realm, associationId);

	res.status(result.status).json(result.data || { message: result.message });
};

export const getUsersOfAssociation = async (req, res, next): Promise<any> => {
	const { realm, associationId } = req.params;

	const result = await associationServices.getUsersOfAssociation(realm, associationId);

	res.status(result.status).json(result.data || { message: result.message });
};

export const editAssociation = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;
	const associationId = req.params.associationId;
	const associationData = req.body;

	const result = await associationServices.editAssociation(realm, associationId, associationData);

	res.status(result.status).json(result.data || { message: result.message });
};

export const deleteAssociation = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;
	const associationId = req.params.associationId;

	const result = await associationServices.deleteAssociation(realm, associationId);

	res.status(result.status).json(result.data || { message: result.message });
};
