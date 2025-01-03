import express from "express";
import { /* addRole, deleteRole, */ getRoles } from "../controllers/roleController.js";
import { checkAuthentication } from "../utils/authenticationHandler.js";

const roleRoutes = express.Router({ mergeParams: true });

roleRoutes.use(checkAuthentication);

/**
 * @openapi
 * /api/{realm}/roles:
 *   get:
 *     summary: Returns all roles of a realm.
 *     description: |
 *       This endpoint requires an authenticated user.
 *     tags:
 *       - Roles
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
 *                   name:
 *                     type: string
 *                   description:
 *                     type: string
 *                   composite:
 *                     type: boolean
 *                   clientRole:
 *                     type: boolean
 *                   containerId:
 *                     type: string
 *       404:
 *         description: Not Found.
 *       500:
 *         description: Internal Server Error.
 */
roleRoutes.get("/", getRoles);

/* Don't add swagger. Routes do not work: here in case needed later -> jtj-client needs manage-authorization role
roleRoutes.post("/", addRole);

roleRoutes.delete("/:roleName", deleteRole);

// Delete a composites from a role.
roleRoutes.delete("/:realm/:roleName/composites", deleteComposite);

// Add a composite to a role.
roleRoutes.post("/:realm/:roleName/composites", addComposite);

// Get composites of a role.
roleRoutes.post("/:realm/:roleName/composites", getComposites);
*/

export default roleRoutes;
