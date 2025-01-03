import express from "express";
import * as associationController from "../controllers/associationController.js";
import { checkAuthentication } from "../utils/authenticationHandler.js";

const associationRoutes = express.Router({ mergeParams: true });

/**
 * @openapi
 * /api/{realm}/associations:
 *   post:
 *     summary: Creates a new association.
 *     description: |
 *       This endpoint requires the 'union_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Associations
 *     security:
 *       - oidcAuth: ['union_admin']
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *     requestBody:
 *       description: JSON object containing association information.
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               email:
 *                 type: string
 *               management:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     role:
 *                       type: string
 *               address:
 *                 type: string
 *               website:
 *                 type: string
 *     responses:
 *       201:
 *         description: Resource created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 union_id:
 *                   type: integer
 *                 name:
 *                   type: string
 *                 description:
 *                   type: string
 *                 email:
 *                   type: string
 *                 management:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       email:
 *                         type: string
 *                       role:
 *                         type: string
 *                 address:
 *                   type: string
 *                 website:
 *                   type: string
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
associationRoutes.post(
	"/",
	checkAuthentication(["union_admin"]),
	associationController.createAssociation
);

/**
 * @openapi
 * /api/{realm}/associations:
 *   get:
 *     summary: Returns all associations within an union.
 *     description: |
 *       This endpoint requires the 'union_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Associations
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
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   union_id:
 *                     type: integer
 *                   name:
 *                     type: string
 *                   description:
 *                     type: string
 *                   email:
 *                     type: string
 *                   management:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         name:
 *                           type: string
 *                         email:
 *                           type: string
 *                         role:
 *                           type: string
 *                   address:
 *                     type: string
 *                   website:
 *                     type: string
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
associationRoutes.get(
	"/",
	checkAuthentication(["union_admin"]),
	associationController.getAllAssociations
);

/**
 * @openapi
 * /api/{realm}/associations/{associationId}:
 *   get:
 *     summary: Returns an association based on its id.
 *     description: |
 *       This endpoint requires an authenticated user.
 *     tags:
 *       - Associations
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
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 union_id:
 *                   type: integer
 *                 name:
 *                   type: string
 *                 description:
 *                   type: string
 *                 email:
 *                   type: string
 *                 management:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       email:
 *                         type: string
 *                       role:
 *                         type: string
 *                 address:
 *                   type: string
 *                 website:
 *                   type: string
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
associationRoutes.get(
	"/:associationId",
	checkAuthentication(),
	associationController.getAssociation
);

/**
 * @openapi
 * /api/{realm}/associations/{associationId}/users:
 *   get:
 *     summary: Returns all users withing an association.
 *     description: |
 *       This endpoint requires the 'union_admin' or 'association_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Associations
 *     security:
 *       - oidcAuth: ['union_admin', 'association_admin']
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
 *                     type: string
 *                   username:
 *                     type: string
 *                   emailVerified:
 *                     type: boolean
 *                   email:
 *                     type: string
 *                   firstName:
 *                     type: string
 *                   lastName:
 *                     type: string
 *                   createdTimestamp:
 *                     type: integer
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
associationRoutes.get(
	"/:associationId/users",
	checkAuthentication(["union_admin", "association_admin"]),
	associationController.getUsersOfAssociation
);

/**
 * @openapi
 * /api/{realm}/associations/{associationId}:
 *   put:
 *     summary: Edits an association.
 *     description: |
 *       This endpoint requires the 'union_admin' or 'association_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Associations
 *     security:
 *       - oidcAuth: ['union_admin', 'association_admin']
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
 *       description: JSON object containing association information.
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               email:
 *                 type: string
 *               management:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     role:
 *                       type: string
 *               address:
 *                 type: string
 *               website:
 *                 type: string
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
 *                 name:
 *                   type: string
 *                 description:
 *                   type: string
 *                 email:
 *                   type: string
 *                 management:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       email:
 *                         type: string
 *                       role:
 *                         type: string
 *                   address:
 *                     type: string
 *                   website:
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
associationRoutes.put(
	"/:associationId",
	checkAuthentication(["union_admin", "association_admin"]),
	associationController.editAssociation
);

/**
 * @openapi
 * /api/{realm}/associations/{associationId}:
 *   delete:
 *     summary: Deletes an association.
 *     description: |
 *       This endpoint requires the 'union_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Associations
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
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 union_id:
 *                   type: integer
 *                 name:
 *                   type: string
 *                 description:
 *                   type: string
 *                 email:
 *                   type: string
 *                 management:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       email:
 *                         type: string
 *                       role:
 *                         type: string
 *                 address:
 *                   type: string
 *                 website:
 *                   type: string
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
associationRoutes.delete(
	"/:associationId",
	checkAuthentication(["union_admin"]),
	associationController.deleteAssociation
);

export default associationRoutes;
