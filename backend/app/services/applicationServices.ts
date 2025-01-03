import ApplicationModel from "../models/applicationModel.js";
import RegistrationApplicationModel from "../models/registrationApplicationModel.js";
import ApplicationCommentModel from "../models/applicationCommentModel.js";
import AssociationModel from "../models/associationModel.js";
import { getUnionByRealmName } from "../services/unionServices.js";
import * as validators from "../utils/validation.js";
import * as fileHandler from "../utils/fileHandler.js";
import * as emailHandler from "../utils/emailHandler.js";
import ApplicationAttachmentModel from "../models/applicationAttachmentModel.js";

/**
 * Creates a new association registration application in the database. Sends an email to the applier and the union they are applying to of the application.
 *
 * @param {string} realm - The name of the realm.
 * @param {object} applicationData - Data for the new application.
 * @param {string} applicationData.association_name - The name of the association.
 * @param {string} applicationData.association_website_url - The website url of the association.
 * @param {string} applicationData.contact_person - The contact person for the application.
 * @param {string} applicationData.email - The email of the contact person.
 * @param {string} applicationData.information - Additional information for the application, such as why they are applying.
 * @returns {{
 *   status: number,
 *   message?: string
 * }} - Result of the operation (status on success with message on failure).
 */
export const createNewRegistrationApplication = async (
	realm: string,
	applicationData: any
): Promise<any> => {
	try {
		const union = await getUnionByRealmName(realm);
		if (union === null) {
			return { status: 404, message: "Union does not exist" };
		}
		if (!validators.validateRegistrationData(applicationData)) {
			return { status: 400, message: "Invalid request" };
		}
		const query = await getRegistrationApplicationsByName(applicationData.association_name);
		if (query !== null) {
			for (const element of query) {
				if (
					element.status === validators.Status.Pending ||
					element.status === validators.Status.Accepted
				) {
					return { status: 409, message: "This association already has an application" };
				}
			}
		}
		const application = await RegistrationApplicationModel.query().insertAndFetch({
			union_id: union.id,
			association_name: applicationData.association_name,
			association_website_url: applicationData.association_website_url,
			contact_person: applicationData.contact_person,
			email: applicationData.email,
			information: applicationData.information
		});

		if (application) {
			await emailHandler.sendRegistrationApplicationEmail(union.email, application);
			await emailHandler.sendRegistrationReceivedEmail(application);
			return { status: 204, message: "Application sent" };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	} catch (error) {
		console.error(error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	}
};

/**
 * Updates association registration application data in the database. Sends an email to the applier and the union of the update.
 *
 * @param {string} realm - The name of the realm.
 * @param {string} id - The id of the application.
 * @param {object} data - Updated data for the application.
 * @param {string} data.association_name - The name of the association.
 * @param {string} data.association_website_url - The website url of the association.
 * @param {string} data.contact_person - The contact person for the application.
 * @param {string} data.email - The email of the contact person.
 * @param {string} data.information - Additional information for the application, such as why they are applying.
 * @returns {{
 *   status: number,
 *   message?: string
 * }} - Result of the operation (status on success with message on failure).
 */
export const updateRegistrationApplicationDataByID = async (
	realm: string,
	id: string,
	data: any
): Promise<any> => {
	try {
		const union = await getUnionByRealmName(realm);
		if (union === null) {
			return { status: 404, message: "Union does not exist" };
		}
		if (!validators.isUUID(id)) {
			return { status: 400, message: "Invalid ID" };
		}
		const application = await RegistrationApplicationModel.query().findById(id);
		if (!application) {
			return { status: 404, message: "Application not found" };
		}
		if (application.status !== validators.Status.Pending) {
			return { status: 409, message: "Application already has a decision" };
		}
		if (Object.keys(data).length === 0 || !validators.validateRegistrationData(data)) {
			return { status: 400, message: "Invalid request" };
		}
		const updateData: {
			association_name?: any;
			association_website_url?: any;
			contact_person?: any;
			email?: any;
			information?: any;
			send_date?: any;
		} = {};
		updateData.association_name = data.association_name;
		updateData.association_website_url = data.association_website_url;
		updateData.contact_person = data.contact_person;
		updateData.email = data.email;
		updateData.information = data.information;
		updateData.send_date = RegistrationApplicationModel.raw("CURRENT_DATE");

		if (
			updateData.association_name &&
			updateData.association_name !== application.association_name
		) {
			const associations = await RegistrationApplicationModel.query()
				.where("association_name", updateData.association_name)
				.whereIn("status", ["Accepted", "Pending"]);
			if (associations.length > 0) {
				return { status: 409, message: "Duplicate association name" };
			}
		}
		const updatedApplication = await RegistrationApplicationModel.query().patchAndFetchById(
			application.id,
			updateData
		);
		if (updatedApplication) {
			await emailHandler.sendRegistrationUpdatedEmailtoUser(updatedApplication);
			await emailHandler.sendRegistrationUpdatedEmailtoUnion(union.email, updatedApplication);
			return { status: 204, message: "Application updated" };
		} else {
			return { status: 404, message: "Application not found" };
		}
	} catch (error) {
		console.error(error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	}
};

/**
 * Updates association registration application status in the database. Sends an email to the applier of the decision.
 *
 * @param {string} realm - The name of the realm.
 * @param {string} id - The id of the application.
 * @param {object} data - Data of the decision.
 * @param {string} data.status - The given decision status (Accepted/Rejected).
 * @returns {{
 *   status: number,
 *	 data?: {
 *     id: number,
 *     union_id: number,
 *     association_name: string
 *     association_website_url: string,
 *     contact_person: string,
 *     email: string,
 *     information: string,
 *     send_date: string,
 *     status: string
 *   },
 *   message?: string
 * }} - Result of the operation (status with either data on success or message on failure).
 */
export const updateRegistrationApplicationStatusByID = async (
	realm: string,
	id: string,
	data: any
): Promise<any> => {
	try {
		const union = await getUnionByRealmName(realm);
		if (union === null) {
			return { status: 404, message: "Union does not exist" };
		}
		if (!validators.isUUID(id)) {
			return { status: 400, message: "Invalid ID" };
		}
		const application = await RegistrationApplicationModel.query().findById(id);
		if (!application) {
			return { status: 404, message: "Application not found" };
		}
		if (application.status !== validators.Status.Pending) {
			return { status: 409, message: "Application already has a decision" };
		}
		const updateData: {
			status?: any;
		} = {};
		if (data.status && validators.isStatusString(data.status)) {
			updateData.status = data.status;
		} else {
			return { status: 400, message: "Invalid request" };
		}
		const updatedApplication = await RegistrationApplicationModel.query().patchAndFetchById(
			application.id,
			updateData
		);
		if (updatedApplication) {
			await emailHandler.sendRegistrationResolvedEmail(
				updatedApplication.email,
				updatedApplication
			);
			return { status: 200, data: updatedApplication };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	} catch (error) {
		console.error(error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	}
};

/**
 * Retrieves all association registration applications of a given realm/union.
 *
 * @param {string} realm - The name of the realm.
 * @returns {{
 *   status: number,
 *	 data?: Array<{
 *     id: number,
 *     union_id: number,
 *     association_name: string
 *     association_website_url: string,
 *     contact_person: string,
 *     email: string,
 *     information: string,
 *     send_date: string,
 *     status: string
 *	}>,
 *   message?: string
 * }} - Result of the operation (status with either data on success or message on failure).
 */
export const getAllRegistrationApplications = async (realm: string): Promise<any> => {
	try {
		const union = await getUnionByRealmName(realm);

		if (union === null) {
			return { status: 404, message: "Union does not exist" };
		}
		const applications = await RegistrationApplicationModel.query().where("union_id", union.id);
		return { status: 200, data: applications };
	} catch (error) {
		console.error(error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	}
};

/**
 * Retrieves  registration applications by association name.
 *
 * @param {string} associationName - The name of the association.
 * @returns {{
 *   status: number,
 *	 data?: Array<{
 *     id: number,
 *     union_id: number,
 *     association_name: string
 *     association_website_url: string,
 *     contact_person: string,
 *     email: string,
 *     information: string,
 *     send_date: string,
 *     status: string
 *	}>,
 *   message?: string
 * }} - Result of the operation (status with either data on success or message on failure).
 */
const getRegistrationApplicationsByName = async (associationName: string): Promise<any> => {
	try {
		const query = await RegistrationApplicationModel.query().where(
			"association_name",
			associationName
		);
		if (query.length > 0) {
			return query;
		} else {
			return null;
		}
	} catch (error) {
		console.error(error);
		return null;
	}
};

/**
 * Creates a new application in the database.
 *
 * @param {string} realm - The name of the realm.
 * @param {string} associationId - The id of the association.
 * @param {object} applicationData - Data for the new application. Can have multiple fields.
 * @param {string} applicationData.application_name - The name of the application. Required.
 * @param {Array} files - Array of filenames of the optionally sent files in the request.
 * @returns {
 *   status: number,
 *   message?: string
 * } -  Result of the operation (status on success with message on failure).
 */
export const createApplication = async (
	realm: string,
	associationId: any,
	applicationData: any,
	files: any
): Promise<any> => {
	try {
		const union = await getUnionByRealmName(realm);
		if (union === null) {
			return { status: 404, message: "Union does not exist" };
		}
		if (!Number.isInteger(Number(associationId))) {
			return { status: 400, message: "Invalid ID" };
		}
		const association = await AssociationModel.query().findById(associationId);
		if (!association) {
			return { status: 404, message: "Association does not exist" };
		}
		const data = applicationData;
		if (!data || data.files || data.files === "") {
			return { status: 400, message: "Invalid request" };
		}
		let applicationName;

		if (data.application_name) {
			applicationName = data.application_name;
			const query = await ApplicationModel.query()
				.where("application_name", applicationName)
				.where("association_id", association.id)
				.where("status", "Pending");
			if (query.length > 0) {
				return { status: 409, message: "Association already has a pending application" };
			}
			delete data.application_name;
		}
		if (!data || !validators.validateApplicationData(data)) {
			return { status: 400, message: "Invalid request" };
		}
		const applicationFiles = fileHandler.returnRequestFilenames(files);
		const application = await ApplicationModel.query()
			.insert({
				union_id: union.id,
				association_id: parseInt(associationId),
				application_name: applicationName,
				application_data: data
			})
			.withGraphFetched("association");

		if (application) {
			await insertApplicationAttachments(applicationFiles, application, union);
			return { status: 204, message: "Application sent" };
		} else {
			return { status: 400, message: "Invalid request" };
		}
	} catch (error) {
		console.error(error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	}
};

/**
 * Updates application status in the database. Sends an email to the applier of the decision.
 *
 * @param {string} realm - The name of the realm.
 * @param {string} applicationId - The id of the application.
 * @param {object} data - Data of the decision.
 * @param {string} data.status - The given decision status (Accepted/Rejected/Returned).
 * @param {string} data.comment? - Optional comment of the decision (Required if status = Returned).
 * @returns {
 *   status: number,
 *	 data?: { Array <{
 *     id: number,
 *     union_id: number,
 *     association_id: number
 *     application_name: string,
 *     application_data: object,
 *     send_date: string,
 *     status: string,
 *	  attachments: Array<{
 *	  	id: number,
 *       filename: string,
 *       filename_user: string
 *	  }>,
 *	  comments: Array<{
 *	  	id: number,
 *       comment: string
 *	  }>
 *   }>},
 *   message?: string
 * } - Result of the operation (status with either data on success or message on failure).
 */
export const updateApplicationStatusById = async (
	realm: string,
	applicationId: number,
	data: any
): Promise<any> => {
	try {
		const union = await getUnionByRealmName(realm);
		if (union === null) {
			return { status: 404, message: "Union does not exist" };
		}
		if (!Number.isInteger(Number(applicationId))) {
			return { status: 400, message: "Invalid ID" };
		}
		const application = await ApplicationModel.query()
			.findById(applicationId)
			.withGraphFetched("association");
		if (!application) {
			return { status: 404, message: "Application not found" };
		}
		if (
			application.status === validators.Status.Accepted ||
			application.status === validators.Status.Rejected
		) {
			return { status: 409, message: "Application already has a decision" };
		}
		if (
			!data.status ||
			!validators.isStatusString(data.status) ||
			(data.status === validators.Status.Returned && (!data.comment || data.comment.trim() === ""))
		) {
			return { status: 400, message: "Invalid request" };
		}
		const updateData = {
			status: data.status.charAt(0).toUpperCase() + data.status.slice(1).toLowerCase()
		};

		await ApplicationModel.query().patch(updateData).findById(applicationId);

		let emailcomment = "None";
		if (data.comment && data.comment !== "" && application.status) {
			emailcomment = await handleApplicationComment(application.id, data.comment);
		}

		const association: AssociationModel = (application as any).association;
		await handleApplicationResolvedEmail(emailcomment, application, association.email);

		const updated = await ApplicationModel.query()
			.findById(applicationId)
			.withGraphJoined("attachments(excludeApplicationId)")
			.withGraphFetched("comments(selectIdAndComment)");
		if (updated) {
			return { status: 200, data: updated };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	} catch (error) {
		console.error(error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	}
};

/**
 * Updates  application data in the database
 *
 * @param {string} realm - The name of the realm.
 * @param {string} applicationId - The id of the application.
 * @param {object} data - Updated data for the application. Can have multiple fields.
 * @param {Array} files - Array of filenames of the optionally sent files in the request.
 * @returns {{
 *   status: number,
 *   message?: string
 * }} - Result of the operation (status on success with message on failure).
 */
export const updateApplicationDataById = async (
	realm: string,
	applicationId: number,
	data: any,
	files: any
): Promise<any> => {
	try {
		const union = await getUnionByRealmName(realm);
		if (union === null) {
			return { status: 404, message: "Union does not exist" };
		}
		if (!Number.isInteger(Number(applicationId))) {
			return { status: 400, message: "Invalid ID" };
		}
		const application = await ApplicationModel.query()
			.findById(applicationId)
			.withGraphFetched("association");
		if (!application) {
			return { status: 404, message: "Application not found" };
		}
		if (
			application.status !== validators.Status.Pending &&
			application.status !== validators.Status.Returned
		) {
			return { status: 409, message: "Application already has a decision" };
		}
		const applicationFiles = fileHandler.returnRequestFilenames(files);
		if (
			!data ||
			(Object.keys(data).length === 0 && applicationFiles.length === 0) ||
			!validators.validateApplicationData(data)
		) {
			return { status: 400, message: "Invalid request" };
		}
		const updateData: {
			application_name?: string;
			application_data?: any;
		} = {};

		if (data.application_name) {
			updateData.application_name = data.application_name;
			delete data.application_name;
		}
		if (Object.keys(data).length > 0) {
			updateData.application_data = data;
		}
		await ApplicationModel.query().patch(updateData).findById(applicationId);

		if (applicationFiles.length > 0) {
			await insertApplicationAttachments(applicationFiles, application, union);
		}
		const updated = await ApplicationModel.query()
			.findById(applicationId)
			.withGraphJoined("attachments(excludeApplicationId)")
			.withGraphFetched("comments(selectIdAndComment)");
		return { status: 200, data: updated };
	} catch (error) {
		console.error(error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	}
};

/**
 * Inserts application comment in the database.
 *
 * @param {number} applicationId - The id of the application.
 * @param {string} applicationComment - Given comment for the application.
 * @returns {string} - Returns the inserted comment.
 */
const handleApplicationComment = async (
	applicationId: number,
	applicationComment: string
): Promise<any> => {
	const newComment = await ApplicationCommentModel.query().insert({
		application_id: applicationId,
		comment: applicationComment
	});
	return newComment.comment;
};

/**
 * Retrieves applications by association id.
 *
 * @param {string} realm - The name of the realm.
 * @param {number} associationId - The id of the association.
 * @returns {{
 *   status: number,
 *	 data?: Array<{
 *     id: number,
 *     application_name: string,
 *     application_data: object,
 *     send_date: string,
 *     status: string
 *	}>,
 *   message?: string
 * }} - Result of the operation (status with either data on success or message on failure).
 */
export const getApplicationsByAssociationId = async (
	realm: string,
	associationId: number
): Promise<any> => {
	try {
		const union = await getUnionByRealmName(realm);
		if (union === null) {
			return { status: 404, message: "Union does not exist" };
		}
		if (!Number.isInteger(Number(associationId))) {
			return { status: 400, message: "Invalid ID" };
		}
		const association = await AssociationModel.query().findById(associationId);
		if (!association) {
			return { status: 404, message: "Association does not exist" };
		}
		const query = await ApplicationModel.queryAssociationNoUnionAndAssociationIds(
			associationId,
			union.id
		);
		if (query) {
			return { status: 200, data: query };
		} else {
			return { status: 404, message: "Association not found" };
		}
	} catch (error) {
		console.error(error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	}
};

/**
 * Retrieves all applications by all associations.
 *
 * @param {string} realm - The name of the realm.
 * @returns {{
 *   status: number,
 *	data?: Array<{
 *     id: number,
 *     application_name: string,
 *     application_data: object,
 *     send_date: string,
 *     status: string,
 *	  association: object {
 *	  	id: number,
 *	  	name: string
 *	  }
 *	}>,
 *   message?: string
 * }} - Result of the operation (status with either data on success or message on failure).
 */
export const getAllApplications = async (realm: string): Promise<any> => {
	try {
		const union = await getUnionByRealmName(realm);
		if (union === null) {
			return { status: 404, message: "Union does not exist" };
		}
		const query = await ApplicationModel.queryAllNoUnionAndAssociationIds(union.id).withGraphJoined(
			"[association(selectNameAndId)]"
		);
		if (query) {
			return { status: 200, data: query };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	} catch (error) {
		console.error(error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	}
};

/**
 * Retrieves application.
 *
 * @param {string} realm - The name of the realm.
 * @param {number} applicationId - The id of the association.
 * @returns {{
 *   status: number,
 *	data?: Array<{
 *     id: number,
 *     union_id: number,
 *	  association_id: number,
 *     application_name: string,
 *     application_data: object,
 *     send_date: string,
 *     status: string,
 *	  comments: Array <{
 *		id: number,
 *		name: string
 *	  }>
 *	  attachments: Array<{
 *		id: number,
 *		filename: string,
 *		filename_user: string
 *	  }>
 *	}>,
 *   message?: string
 * }} - Result of the operation (status with either data on success or message on failure).
 */
export const getApplicationById = async (realm: string, applicationId: number): Promise<any> => {
	try {
		const union = await getUnionByRealmName(realm);
		if (union === null) {
			return { status: 404, message: "Union does not exist" };
		}
		if (!Number.isInteger(Number(applicationId))) {
			return { status: 400, message: "Invalid ID" };
		}
		const query = await ApplicationModel.queryApplicationNoAssociationId(applicationId, union.id)
			.withGraphFetched("[association(selectNameAndId)]")
			.withGraphFetched("comments(selectIdAndComment)")
			.withGraphFetched("attachments(excludeApplicationId)");
		if (query) {
			return { status: 200, data: query };
		} else {
			return { status: 404, message: "Application not found" };
		}
	} catch (error) {
		console.error(error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	}
};

/**
 * Retrieves application attachment and returns a filestream and user given filename to the file.
 *
 * @param {string} realm - The name of the realm.
 * @param {number} applicationId - The id of the association.
 * @param {number} attachmentId - The id of the attachment.
 * @returns {{
 *   status: number,
 *	data?: ReadStream,
 *	fileNameUser?: string,
 *	},
 *   message?: string
 * }} - Result of the operation (status with either data on success or message on failure).
 */
export const getApplicationAttachmentById = async (
	realm: string,
	applicationId: number,
	attachmentId: number
): Promise<any> => {
	try {
		const union = await getUnionByRealmName(realm);
		if (union === null) {
			return { status: 404, message: "Union does not exist" };
		}
		if (!Number.isInteger(Number(applicationId)) || !Number.isInteger(Number(attachmentId))) {
			return { status: 400, message: "Invalid ID" };
		}
		const query = await ApplicationModel.query()
			.findById(applicationId)
			.withGraphJoined("attachments")
			.withGraphFetched("association");
		if (query) {
			const association: AssociationModel = (query as any).association;
			const filePath = `${query.union_id.toString()}-${
				union.realm
			}/${query.association_id.toString()}-${association.name}`;
			const attachments: ApplicationAttachmentModel[] = (query as any).attachments;
			const selectedAttachment = attachments.find(
				(attachment) => attachment.id === Number(attachmentId)
			);
			if (selectedAttachment) {
				const fileName = selectedAttachment.filename;
				const fileStream = fileHandler.getFileStream(fileName, filePath);
				if (fileStream) {
					return { status: 200, data: fileStream, fileNameUser: selectedAttachment.filename_user };
				} else {
					return { status: 404, message: "Attachment not found" };
				}
			} else {
				return { status: 404, message: "Attachment not found" };
			}
		} else {
			return { status: 404, message: "Application not found" };
		}
	} catch (error) {
		console.error(error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	}
};

/**
 * Deletes an application by its ID from the specified realm.
 *
 * @param {string} realm - The realm in which the application exists.
 * @param {number} applicationId - The ID of the application to be deleted.
 * @returns {
 *   message?: string
 * } - Result of the operation (status on success with message on failure).
 */
export const deleteApplicationById = async (realm: string, applicationId: number): Promise<any> => {
	try {
		const union = await getUnionByRealmName(realm);
		if (union === null) {
			return { status: 404, message: "Union does not exist" };
		}
		if (!Number.isInteger(Number(applicationId))) {
			return { status: 400, message: "Invalid ID" };
		}
		await deleteAllApplicationAttachments(applicationId, union);
		const deletequery = await ApplicationModel.query().deleteById(applicationId);

		if (deletequery) {
			return { status: 204, message: "Application deleted" };
		} else {
			return { status: 404, message: "Application not found" };
		}
	} catch (error) {
		console.error(error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	}
};

/**
 * Deletes an application attachment by its id.
 *
 * @param {string} realm - The realm in which the application exists.
 * @param {number} applicationId - The ID of the application.
 * @param {number} attachmentId - The ID of the attachment to be deleted.
 * @returns {
 *   message?: string
 * } - Result of the operation (status on success with message on failure).
 */
export const deleteApplicationAttachmentById = async (
	realm: string,
	applicationId: number,
	attachmentId: number
): Promise<any> => {
	try {
		const union = await getUnionByRealmName(realm);
		if (union === null) {
			return { status: 404, message: "Union does not exist" };
		}
		if (!Number.isInteger(Number(applicationId)) || !Number.isInteger(Number(attachmentId))) {
			return { status: 400, message: "Invalid ID" };
		}
		const application = await ApplicationModel.query()
			.findById(applicationId)
			.withGraphFetched("attachments(excludeApplicationId)")
			.withGraphFetched("association");

		if (application) {
			const attachments: ApplicationAttachmentModel[] = (application as any).attachments;
			const selectedAttachment = attachments.find(
				(attachment) => attachment.id === Number(attachmentId)
			);
			const association: AssociationModel = (application as any).association;

			const filePath = `${application.union_id.toString()}-${
				union.realm
			}/${application.association_id.toString()}-${association.name}`;

			const deleteQuery = await ApplicationAttachmentModel.query().deleteById(attachmentId);
			if (deleteQuery && selectedAttachment) {
				fileHandler.deleteFile(selectedAttachment.filename, filePath);
				return { status: 204, message: "Attachment deleted" };
			} else {
				return { status: 404, message: "Attachment not found" };
			}
		} else {
			return { status: 404, message: "Application not found" };
		}
	} catch (error) {
		console.error(error);
		if (error?.statusCode && error.statusCode === 400) {
			return { status: 400, message: "Invalid request" };
		} else {
			return { status: 500, message: "Internal server error" };
		}
	}
};

/**
 * Deletes all attachments related to application by its id.
 *
 * @param {number} applicationId - The ID of the application.
 * @param {string} union - The realm in which the application exists.
 * @returns {void}
 */
const deleteAllApplicationAttachments = async (applicationId: number, union): Promise<void> => {
	try {
		const attachmentquery = await ApplicationModel.query()
			.findById(applicationId)
			.withGraphJoined("attachments")
			.withGraphJoined("association");
		if (attachmentquery) {
			const association: AssociationModel = (attachmentquery as any).association;
			const filePath = `${attachmentquery.union_id.toString()}-${
				union.realm
			}/${attachmentquery.association_id.toString()}-${association.name}`;
			const attachments: ApplicationAttachmentModel[] = (attachmentquery as any).attachments;
			if (attachments.length > 0) {
				for (const attachment of attachments) {
					fileHandler.deleteFile(attachment.filename, filePath);
				}
			}
		}
	} catch (error) {
		console.error(error);
	}
};

/**
 * Moves files sent in a request to permanent storage and inserts attachment names to the database.
 *
 * @param {Array} files - List of files to be moved.
 * @param {object} application - Application object that contains information about the application and the related association.
 * @param {object} union - The union/realm where the association is. Used for directories together with associations.
 * @returns {void}
 */
const insertApplicationAttachments = async (
	files: [any],
	application: any,
	union: any
): Promise<void> => {
	try {
		if (files.length > 0) {
			const filePath = `${application.union_id.toString()}-${
				union.realm
			}/${application.association_id.toString()}-${application.association.name}`;
			fileHandler.moveFilesToPermanent(files, filePath);
			for (const file of files) {
				await ApplicationAttachmentModel.query().insert({
					application_id: application.id,
					filename: file.filename,
					filename_user: file.originalname
				});
			}
		}
	} catch (error) {
		console.error(error);
	}
};

/**
 * Sends an data to emailHandler to send a email to the association of the result of the application.
 *
 * @param {string} emailComment - The realm in which the application exists.
 * @param {object} application - Application object that contains information about the application.
 * @param {string} associationEmail - Email address of the association.
 * @returns {void}
 */
const handleApplicationResolvedEmail = async (
	emailComment: string,
	application: any,
	associationEmail: any
): Promise<any> => {
	const emailData = {
		application: application.application_name,
		date: application.send_date,
		decision: application.status,
		comment: emailComment
	};
	await emailHandler.sendApplicationResolvedEmail(associationEmail, emailData);
};
