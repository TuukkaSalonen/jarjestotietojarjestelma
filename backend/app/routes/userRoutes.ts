import express from "express";
import * as userController from "../controllers/userController.js";
import { checkAuthentication } from "../utils/authenticationHandler.js";

const userRoutes = express.Router({ mergeParams: true });

/**
 * @openapi
 * /api/{realm}/users:
 *   get:
 *     summary: Returns all users of a realm.
 *     description: |
 *       This endpoint requires the 'union_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Users
 *     security:
 *       - oidcAuth: []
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
userRoutes.get("/", checkAuthentication(["union_admin"]), userController.getAllUsers);

/**
 * @openapi
 * /api/{realm}/users/current:
 *   get:
 *     summary: Returns the current user.
 *     tags:
 *       - Users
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
 *                   association:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       name:
 *                         type: string
 *                   roles:
 *                     type: array
 *                     items:
 *                       type: string
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
userRoutes.get("/current", userController.getCurrentUser);

/**
 * @openapi
 * /api/{realm}/users/{userName}:
 *   get:
 *     summary: Returns a user of a realm with the given username.
 *     description: |
 *       This endpoint requires the 'union_admin' or 'association_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Users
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
 *         name: userName
 *         schema:
 *           type: string
 *         description: Name of the user.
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
 *                   type: string
 *                 username:
 *                   type: string
 *                 emailVerified:
 *                   type: boolean
 *                 email:
 *                   type: string
 *                 firstName:
 *                   type: string
 *                 lastName:
 *                   type: string
 *                 createdTimestamp:
 *                   type: integer
 *                 association:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     name:
 *                       type: string
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
userRoutes.get("/:userName", checkAuthentication(["union_admin", "association_admin"]), userController.getUser);

/**
 * @openapi
 * /api/{realm}/users:
 *   post:
 *     summary: Creates a new user in a realm.
 *     description: |
 *       This endpoint requires the 'union_admin' or 'association_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Users
 *     security:
 *       - oidcAuth: ['union_admin', 'association_admin']
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *     requestBody:
 *       description: JSON object containing user information.
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               email:
 *                 type: string
 *               firstName:
 *                 type: string
 *               lastName:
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
 *                   type: string
 *                 username:
 *                   type: string
 *                 email:
 *                   type: string
 *                 firstName:
 *                   type: string
 *                 lastName:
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
userRoutes.post(
	"/",
	checkAuthentication(["union_admin", "association_admin"]),
	userController.createUser
);

/**
 * @openapi
 * /api/{realm}/users/{userName}:
 *   put:
 *     summary: Edits a user in a realm.
 *     description: |
 *       This endpoint requires the 'union_admin' or 'association_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Users
 *     security:
 *       - oidcAuth: ['union_admin','association_admin']
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *       - in: path
 *         name: userName
 *         schema:
 *           type: string
 *         description: Name of the user.
 *         required: true
 *     requestBody:
 *       description: JSON object containing user information.
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               firstName:
 *                 type: string
 *               lastName:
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
 *                   type: string
 *                 username:
 *                   type: string
 *                 email:
 *                   type: string
 *                 firstName:
 *                   type: string
 *                 lastName:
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
userRoutes.put(
	"/:userName",
	checkAuthentication(["union_admin", "association_admin"]),
	userController.editUser
);

/**
 * @openapi
 * /api/{realm}/users/{userName}/roles/{roleName}:
 *   post:
 *     summary: Adds a role to a user in a realm.
 *     description: |
 *       This endpoint requires the 'union_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Users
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
 *         name: userName
 *         schema:
 *           type: string
 *         description: Name of the user.
 *         required: true
 *       - in: path
 *         name: roleName
 *         schema:
 *           type: string
 *         description: Name of the role.
 *         required: true
 *     responses:
 *       204:
 *         description: No Content.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
userRoutes.post(
	"/:userName/roles/:roleName",
	checkAuthentication(["union_admin"]),
	userController.addRoleToUser
);

/**
 * @openapi
 * /api/{realm}/users/{userName}/association/{associationName}:
 *   put:
 *     summary: Adds a user to an association in a realm and removes them from the possible previous one.
 *     description: |
 *       This endpoint requires the 'union_admin' or 'association_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Users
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
 *         name: userName
 *         schema:
 *           type: string
 *         description: Name of the user.
 *         required: true
 *       - in: path
 *         name: associationName
 *         schema:
 *           type: string
 *         description: Name of the association.
 *         required: true
 *     responses:
 *       204:
 *         description: No Content.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
userRoutes.put(
	"/:userName/association/:associationName",
	checkAuthentication(["union_admin", "association_admin"]),
	userController.addUserToAssociation
);

/**
 * @openapi
 * /api/{realm}/users/hard-delete-all-disabled:
 *   delete:
 *     summary: Hard deletes all disabled users in a realm.
 *     description: |
 *       This endpoint requires the 'union_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Users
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
 *       204:
 *         description: No Content.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
userRoutes.delete(
	"/hard-delete-all-disabled",
	checkAuthentication(["union_admin"]),
	userController.hardDeleteAllDisabledUsers
);

/**
 * @openapi
 * /api/{realm}/users/{userName}:
 *   delete:
 *     summary: Soft deletes a user in a realm.
 *     tags:
 *       - Users
 *     description: |
 *       This endpoint requires the 'union_admin' or 'association_admin' role. Ensure that the authenticated user has the necessary role.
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
 *         name: userName
 *         schema:
 *           type: string
 *         description: Name of the user.
 *         required: true
 *     responses:
 *       204:
 *         description: No Content.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
userRoutes.delete(
	"/:userName",
	checkAuthentication(["union_admin", "association_admin"]),
	userController.softDeleteUser
);

/**
 * @openapi
 * /api/{realm}/users/{userName}/roles/{roleName}:
 *   delete:
 *     summary: Removes a role from a user in a realm.
 *     description: |
 *       This endpoint requires the 'union_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Users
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
 *         name: userName
 *         schema:
 *           type: string
 *         description: Name of the user.
 *         required: true
 *       - in: path
 *         name: roleName
 *         schema:
 *           type: string
 *         description: Name of the role.
 *         required: true
 *     responses:
 *       204:
 *         description: No Content.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
userRoutes.delete(
	"/:userName/roles/:roleName",
	checkAuthentication(["union_admin"]),
	userController.removeRoleFromUser
);

/**
 * @openapi
 * /api/{realm}/users/{userName}/association:
 *   delete:
 *     summary: Removes an user from their association in a realm.
 *     description: |
 *       This endpoint requires the 'union_admin' or 'association_admin' role. Ensure that the authenticated user has the necessary role.
 *     tags:
 *       - Users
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
 *         name: userName
 *         schema:
 *           type: string
 *         description: Name of the user.
 *         required: true
 *     responses:
 *       204:
 *         description: No Content.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
userRoutes.delete(
	"/:userName/association",
	checkAuthentication(["union_admin", "association_admin"]),
	userController.removeUserFromAssociation
);

export default userRoutes;
