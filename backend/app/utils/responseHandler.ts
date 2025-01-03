import type express from "express";

/**
 * Handles failure responses by setting the appropriate status code and
 * returning relating failure message as a JSON response.
 *
 * @param {express.Response} res - The Express response object.
 * @param {any} error - The error object containing information about the failure.
 */
export const failureHandler = (res: express.Response, error: any): void => {
	const status = res && (error?.response?.status || error?.status);

	// Mapping of HTTP status codes to default error messages.
	const statusCodes = {
		400: "Invalid request",
		401: "Authorization is invalid",
		403: "Authorization insufficient",
		404: "Resource does not exist",
		409: "Resource already exists"
	};

	// Determine the appropriate error message based on the HTTP status code.
	const message = status && statusCodes[status] ? statusCodes[status] : "Internal server error";

	// Set the HTTP status code and send a JSON response with the error message.
	res.status(status || 500).json({ message });
};
