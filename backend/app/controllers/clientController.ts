import { getClientByClientId } from "../services/clientServices.js";
import { failureHandler } from "../utils/responseHandler.js";

export const getClient = async (req, res, next): Promise<any> => {
	try {
		const realm = req.params.realm;
		const clientId = req.params.clientId;
		const clientInfo = await getClientByClientId(realm, clientId);
		res.status(200).json(clientInfo);
	} catch (error) {
		failureHandler(res, error);
	}
};
