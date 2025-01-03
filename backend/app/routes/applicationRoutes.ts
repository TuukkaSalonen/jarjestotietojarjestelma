import express from "express";
import { fileUpload } from "../utils/fileHandler.js";
import * as applicationController from "../controllers/applicationController.js";
import { checkAuthentication } from "../utils/authenticationHandler.js";

const applicationRoutes = express.Router({ mergeParams: true });

/**
 * @openapi
 * /api/{realm}/applications/registration:
 *   post:
 *     summary: Sends a registration application to an union.
 *     tags:
 *       - Applications
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *     requestBody:
 *       description: JSON object containing application information.
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               association_name:
 *                 type: string
 *               association_website_url:
 *                 type: string
 *               contact_person:
 *                 type: string
 *               email:
 *                 type: string
 *               information:
 *                 type: string
 *     responses:
 *       204:
 *         description: Successful response.
 *       400:
 *         description: Invalid request.
 *       404:
 *         description: Not Found.
 *       409:
 *         description: Conflict.
 *       500:
 *         description: Internal Server Error.
 */
applicationRoutes.post("/registration", applicationController.createRegistrationApplication);

/**
 * @openapi
 * /api/{realm}/applications/association/{associationId}:
 *   post:
 *     summary: Sends an application to an union.
 *     description: |
 *       This endpoint requires an authenticated user.
 *     tags:
 *       - Applications
 *     security:
 *       - oidcAuth: []
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *       - in: path
 *         name: associationId
 *         schema:
 *           type: integer
 *         description: Id of the association.
 *         required: true
 *     requestBody:
 *       description: Can ´have multiple fields. Application_name field required. Other fields can be named differently. Optionally files can be sent using the 'files' property.
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               application_name:
 *                 type: string
 *               free_word:
 *                 type: string
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *             required:
 *               - application_name
 *               - free_word
 *     responses:
 *       204:
 *         description: Successful response.
 *       400:
 *         description: Invalid request.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       409:
 *         description: Conflict.
 *       500:
 *         description: Internal Server Error.
 */
applicationRoutes.post(
	"/association/:associationId",
	checkAuthentication(),
	fileUpload.array("files", 5),
	applicationController.createNewApplication
);

/**
 * @openapi
 * /api/{realm}/applications/registration:
 *   get:
 *     summary: Returns all registration applications related to the union.
 *     description: |
 *       This endpoint requires the 'union_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Applications
 *     security:
 *       - oidcAuth: ['union_admin']
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *     responses:
 *       200:
 *         description: Successful response.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 properties:
 *                   id:
 *                     type: string
 *                     format: uuid
 *                   union_id:
 *                     type: integer
 *                   association_name:
 *                     type: string
 *                   association_website_url:
 *                     type: string
 *                   contact_person:
 *                     type: string
 *                   email:
 *                     type: string
 *                   information:
 *                     type: string
 *                   send_date:
 *                     type: string
 *                   status:
 *                     type: string
 *       400:
 *         description: Invalid request.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
applicationRoutes.get(
	"/registration",
	checkAuthentication(["union_admin"]),
	applicationController.getRegistrationApplications
);

/**
 * @openapi
 * /api/{realm}/applications/association/{associationId}:
 *   get:
 *     summary: Returns all applications sent by the association.
 *     description: |
 *       This endpoint requires an authenticated user.
 *     tags:
 *       - Applications
 *     security:
 *       - oidcAuth: []
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *       - in: path
 *         name: associationId
 *         schema:
 *           type: integer
 *         description: Id of the association.
 *         required: true
 *     responses:
 *       200:
 *         description: Successful response.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   application_name:
 *                     type: string
 *                   application_data:
 *                     type: object
 *                   send_date:
 *                     type: string
 *                   status:
 *                     type: string
 *       400:
 *         description: Invalid request.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
applicationRoutes.get(
	"/association/:associationId",
	checkAuthentication(),
	applicationController.getApplicationsByAssociation
);

/**
 * @openapi
 * /api/{realm}/applications/{id}:
 *   get:
 *     summary: Returns application by its id.
 *     description: |
 *       This endpoint requires an authenticated user.
 *     tags:
 *       - Applications
 *     security:
 *       - oidcAuth: []
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         description: Id of the application.
 *         required: true
 *     responses:
 *       200:
 *         description: Successful response.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 union_id:
 *                   type: integer
 *                 application_name:
 *                   type: string
 *                 application_data:
 *                   type: object
 *                 send_date:
 *                   type: string
 *                 status:
 *                   type: string
 *                 association:
 *                   type: object
 *                   properties:
 *                     id: 
 *                       type: integer
 *                     name:
 *                       type: string
 *                 comments:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       comment:
 *                         type: string
 *                 attachments:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       filename:
 *                         type: string
 *                       filename_user:
 *                         type: string
 *       400:
 *         description: Invalid request.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
applicationRoutes.get("/:id", checkAuthentication(), applicationController.getApplication);

/**
 * @openapi
 * /api/{realm}/applications/{id}/attachments/{attachmentId}:
 *   get:
 *     summary: Retrieves application attachment by its id.
 *     description: |
 *       This endpoint requires an authenticated user.
 *     tags:
 *       - Applications
 *     security:
 *       - oidcAuth: []
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         description: Id of the application.
 *         required: true
 *       - in: path
 *         name: attachmentId
 *         schema:
 *           type: integer
 *         description: Id of the attachment.
 *         required: true
 *     responses:
 *       200:
 *         description: Successful response. The attachment will be streamed.
 *         content:
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 *         headers:
 *           Content-Disposition:
 *             schema:
 *               type: string
 *               example: attachment; filename="Attachment.pdf"
 *       400:
 *         description: Invalid request.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
applicationRoutes.get(
	"/:id/attachments/:attachmentId",
	checkAuthentication(),
	applicationController.getApplicationAttachment
);

/**
 * @openapi
 * /api/{realm}/applications:
 *   get:
 *     summary: Gets all applications sent by all associations in the union.
 *     description: |
 *        This endpoint requires the 'union_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Applications
 *     security:
 *       - oidcAuth: ['union_admin']
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *     responses:
 *       200:
 *         description: Successful response.
 *         content:
 *          application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   application_name:
 *                     type: string
 *                   application_data:
 *                     type: object
 *                   send_date:
 *                     type: string
 *                   status:
 *                     type: string
 *                   association:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       name:
 *                         type: string
 *       400:
 *         description: Invalid request.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
applicationRoutes.get(
	"/",
	checkAuthentication(["union_admin"]),
	applicationController.getAllApplicationsByAssociations
);

/**
 * @openapi
 * /api/{realm}/applications/{id}:
 *   put:
 *     summary: Updates the data of the application.
 *     description: |
 *       This endpoint requires an authenticated user.
 *     tags:
 *       - Applications
 *     security:
 *       - oidcAuth: []
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         description: ID of the application.
 *         required: true
 *     requestBody:
 *       description: Can contain multiple properties. Optionally files can be sent with other data or by itself using 'files' property.
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               application_name:
 *                 type: string
 *               free_word:
 *                 type: string
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Successful response.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 union_id:
 *                   type: integer
 *                 association_id:
 *                   type: integer
 *                 application_name:
 *                   type: string
 *                 application_data:
 *                   type: object
 *                 send_date:
 *                   type: string
 *                 status:
 *                   type: string
 *                 attachments:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       filename:
 *                         type: string
 *                       filename_user:
 *                         type: string
 *                 comments:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       comment:
 *                         type: string
 *       400:
 *         description: Invalid request.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       409:
 *         description: Conflict.
 *       500:
 *         description: Internal Server Error.
 */
applicationRoutes.put(
	"/:id",
	checkAuthentication(),
	fileUpload.array("files", 5),
	applicationController.updateApplicationData
);

/**
 * @openapi
 * /api/{realm}/applications/{id}/status:
 *   put:
 *     summary: Updates the status of the application.
 *     description: |
 *       This endpoint requires the 'union_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Applications
 *     security:
 *       - oidcAuth: ['union_admin']
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         description: ID of the application.
 *         required: true
 *     requestBody:
 *       description: Status field can be 'Accepted/Rejected/Returned'. Comment field required on returning.
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *               comment:
 *                 type: string
 *           examples:
 *             example1:
 *               summary: Accept an application.
 *               value:
 *                 status: "Accepted"
 *             example2:
 *               summary: Return an application.
 *               value:
 *                 status: "Returned"
 *                 comment: "Please provide an attachment."
 *     responses:
 *       200:
 *         description: Successful response.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   union_id:
 *                     type: integer
 *                   association_id:
 *                     type: integer
 *                   application_name:
 *                     type: string
 *                   application_data:
 *                     type: object
 *                   send_date:
 *                     type: string
 *                   status:
 *                     type: string
 *                   attachments:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                         filename:
 *                           type: string
 *                         filename_user:
 *                           type: string
 *                   comments:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: integer
 *                         comment:
 *                           type: string
 *       400:
 *         description: Invalid request.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       409:
 *         description: Conflict.
 *       500:
 *         description: Internal Server Error.
 */
applicationRoutes.put(
	"/:id/status",
	checkAuthentication(["union_admin"]),
	applicationController.updateApplicationStatus
);

/**
 * @openapi
 * /api/{realm}/applications/registration/{id}:
 *   put:
 *     summary: Update registration application data.
 *     tags:
 *       - Applications
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Id of the application.
 *         required: true
 *     requestBody:
 *       description: Updated data.
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *               association_name:
 *                 type: string
 *               association_website_url:
 *                 type: string
 *               contact_person:
 *                 type: string
 *               email:
 *                 type: string
 *               information:
 *                 type: string
 *           examples:
 *             example1:
 *               summary: Modify application data
 *               value:
 *                 association_name: "Association"
 *                 association_website_url: "Association.com"
 *                 contact_person: "Hemuli"
 *                 email: "Association@gmail.com"
 *                 information: "I want to apply because..."
 *     responses:
 *       204:
 *         description: Successful response.
 *       400:
 *         description: Invalid request.
 *       404:
 *         description: Not Found.
 *       409:
 *         description: Conflict.
 *       500:
 *         description: Internal Server Error.
 */
applicationRoutes.put("/registration/:id", applicationController.updateRegistrationApplicationData);

/**
 * @openapi
 * /api/{realm}/applications/registration/{id}/status:
 *   put:
 *     summary: Updates the status of the registration application.
 *     description: |
 *       This endpoint requires the 'union_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Applications
 *     security:
 *       - oidcAuth: ['union_admin']
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID of the application.
 *         required: true
 *     requestBody:
 *       description: Status field can be 'Accepted/Rejected'.
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *           examples:
 *             example1:
 *               summary: Accept an application.
 *               value:
 *                 status: "Accepted"
 *     responses:
 *       200:
 *         description: Successful response.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   union_id:
 *                     type: integer
 *                   association_name:
 *                     type: string
 *                   association_website_url:
 *                     type: string
 *                   contact_person:
 *                     type: string
 *                   email:
 *                     type: string
 *                   information:
 *                     type: string
 *                   send_date:
 *                     type: string
 *                   status:
 *                     type: string
 *       400:
 *         description: Invalid request.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       409:
 *         description: Conflict.
 *       500:
 *         description: Internal Server Error.
 */
applicationRoutes.put(
	"/registration/:id/status",
	checkAuthentication(["union_admin"]),
	applicationController.updateRegistrationApplicationStatus
);

/**
 * @openapi
 * /api/{realm}/applications/{id}:
 *   delete:
 *     summary: Deletes an application by id.
 *     description: |
 *       This endpoint requires an authenticated user.
 *     tags:
 *       - Applications
 *     security:
 *       - oidcAuth: []
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         description: Id of the application.
 *         required: true
 *     responses:
 *       204:
 *         description: Successful response.
 *       400:
 *         description: Invalid request.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
applicationRoutes.delete("/:id", checkAuthentication(), applicationController.deleteApplication);

/**
 * @openapi
 * /api/{realm}/applications/{id}/attachments/{attachmentId}:
 *   delete:
 *     summary: Deletes an application attachment by id.
 *     description: |
 *       This endpoint requires an authenticated user.
 *     tags:
 *       - Applications
 *     security:
 *       - oidcAuth: []
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         description: Id of the application.
 *         required: true
 *       - in: path
 *         name: attachmentId
 *         schema:
 *           type: integer
 *         description: Id of the attachment.
 *         required: true
 *     responses:
 *       204:
 *         description: Successful response.
 *       400:
 *         description: Invalid request.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
applicationRoutes.delete(
	"/:id/attachments/:attachmentId",
	checkAuthentication(),
	applicationController.deleteApplicationAttachment
);

export default applicationRoutes;
