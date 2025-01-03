import express from "express";
import passport from "passport";

import * as authController from "../controllers/authController.js";

const authRoutes = express.Router();

// Route for the login callback.
authRoutes.get("/callback", authController.loginCallback);

/**
 * @openapi
 * /auth/{realm}:
 *   get:
 *     summary: Redirects user to Keycloak login page after a successful login.
 *     tags:
 *       - Login / logout
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *     responses:
 *       302:
 *         description: Found.
 *       500:
 *         description: Internal Server Error.
 */
authRoutes.get("/:realm", (req, res, next) => {
	passport.authenticate("oidc", {
		successRedirect: "http://localhost:5173"
	})(req, res, next);
});

/**
 * @openapi
 * /auth/{realm}/logout:
 *   get:
 *     summary: Redirects user to Keycloak logout page.
 *     tags:
 *       - Login / logout
 *     parameters:
 *       - in: path
 *         name: realm
 *         schema:
 *           type: string
 *         description: Name of the realm.
 *         required: true
 *     responses:
 *       302:
 *         description: Found.
 *       500:
 *         description: Internal Server Error.
 */
authRoutes.get("/:realm/logout", authController.logout);

export default authRoutes;
