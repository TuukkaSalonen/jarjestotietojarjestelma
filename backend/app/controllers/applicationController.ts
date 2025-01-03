import * as applicationServices from "../services/applicationServices.js";
import { clearTempRequestFiles } from "../utils/fileHandler.js";

export const createRegistrationApplication = async (req, res, next): Promise<any> => {
	const applicationData = req.body;
	const realm = req.params.realm;

	const result = await applicationServices.createNewRegistrationApplication(realm, applicationData);
	res.status(result.status).json({ message: result.message });
};
export const getRegistrationApplications = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;
	const result = await applicationServices.getAllRegistrationApplications(realm);
	res.status(result.status).json(result.data || { message: result.message });
};

export const updateRegistrationApplicationStatus = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;
	const id = req.params.id;
	const data = req.body;
	const result = await applicationServices.updateRegistrationApplicationStatusByID(realm, id, data);
	res.status(result.status).json(result.data || { message: result.message });
};

export const updateRegistrationApplicationData = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;
	const id = req.params.id;
	const data = req.body;
	const result = await applicationServices.updateRegistrationApplicationDataByID(realm, id, data);
	res.status(result.status).json(result.data || { message: result.message });
};

export const getApplicationsByAssociation = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;
	const id = req.params.associationId;
	const result = await applicationServices.getApplicationsByAssociationId(realm, id);
	res.status(result.status).json(result.data || { message: result.message });
};

export const getAllApplicationsByAssociations = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;
	const result = await applicationServices.getAllApplications(realm);
	res.status(result.status).json(result.data || { message: result.message });
};

export const updateApplicationData = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;
	const id = req.params.id;
	const data = req.body;
	const files = req.files;
	if (req.fileValidationError) {
		res.status(400).json({ message: "Invalid file type" });
		clearTempRequestFiles(files);
		return;
	}
	const result = await applicationServices.updateApplicationDataById(realm, id, data, files);
	if (files && files.length > 0 && result.status !== 200) {
		clearTempRequestFiles(files);
	}
	res.status(result.status).json(result.data || { message: result.message });
};

export const updateApplicationStatus = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;
	const id = req.params.id;
	const data = req.body;
	const result = await applicationServices.updateApplicationStatusById(realm, id, data);
	res.status(result.status).json(result.data || { message: result.message });
};

export const createNewApplication = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;
	const id = req.params.associationId;
	const applicationData = req.body;
	const files = req.files;
	if (req.fileValidationError) {
		clearTempRequestFiles(files);
		res.status(400).json({ message: "Invalid file type" });
		return;
	}
	const result = await applicationServices.createApplication(realm, id, applicationData, files);
	if (files && files.length > 0 && result.status !== 204) {
		clearTempRequestFiles(files);
	}
	res.status(result.status).json(result.data || { message: result.message });
};

export const getApplication = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;
	const applicationId = req.params.id;
	const result = await applicationServices.getApplicationById(realm, applicationId);
	res.status(result.status).json(result.data || { message: result.message });
};

export const getApplicationAttachment = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;
	const applicationId = req.params.id;
	const attachmentId = req.params.attachmentId;
	const result = await applicationServices.getApplicationAttachmentById(
		realm,
		applicationId,
		attachmentId
	);
	if (result.status === 200) {
		const fileName = result.fileNameUser;
		res.setHeader("Content-Disposition", `attachment; filename="${fileName}`);
		res.setHeader("Content-Type", "application/octet-stream");
		result.data.pipe(res);
	} else {
		res.status(result.status).json(result.data || { message: result.message });
	}
};

export const deleteApplication = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;
	const applicationId = req.params.id;
	const result = await applicationServices.deleteApplicationById(realm, applicationId);
	res.status(result.status).json(result.data || { message: result.message });
};

export const deleteApplicationAttachment = async (req, res, next): Promise<any> => {
	const realm = req.params.realm;
	const applicationId = req.params.id;
	const attachmentId = req.params.attachmentId;
	const result = await applicationServices.deleteApplicationAttachmentById(
		realm,
		applicationId,
		attachmentId
	);
	res.status(result.status).json(result.data || { message: result.message });
};
