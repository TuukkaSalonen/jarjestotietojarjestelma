/**
 * Validates user data to ensure that required fields are present and have non-empty values.
 *
 * @param {object} userData - The user data to be validated.
 * @param {string} userData.username - The username of the user.
 * @param {string} userData.email - The email of the user.
 * @param {string} userData.firstName - The first name of the user.
 * @param {string} userData.lastName - The last name of the user.
 * @returns {boolean} - Returns true if the user data is valid, otherwise false.
 */
export const userDataValidator = (userData: any): boolean => {
	if (
		!userData.username ||
		!userData.email ||
		!userData.firstName ||
		!userData.lastName ||
		userData.username === "current" ||
		Object.values(userData).some((val) => val === "")
	) {
		return false;
	}
	return true;
};

/**
 * Validates association data to ensure that required fields are present and have non-empty values.
 *
 * @param {object} associationData - The association data to be validated.
 * @param {string} associationData.name - The name of the association.
 * @param {string} associationData.description - The description of the association.
 * @param {string} associationData.email - The email of the association.
 * @param {string} associationData.address - The address of the association.
 * @param {string} associationData.website - The website URL of the association.
 * @param {Array<object>} associationData.management - An array of objects representing management personnel.
 * @returns {boolean} - Returns true if the association data is valid, otherwise false.
 */
export const associationDataValidator = (associationData: any): boolean => {
	if (
		!associationData.name ||
		!associationData.description ||
		!associationData.email ||
		!associationData.management ||
		!Array.isArray(associationData.management) ||
		associationData.management.length === 0 ||
		!associationData.address ||
		!associationData.website ||
		Object.values(associationData).some((val) => val === "")
	) {
		return false;
	}
	if (!associationData.management.every((person: any) => typeof person === "object")) {
		return false;
	}
	return true;
};

/**
 * Checks whether a given string is a valid UUID.
 *
 * @param {string} str - The string to be checked for UUID format.
 * @returns {boolean} - Returns true if the string is a valid UUID, otherwise false.
 */
export const isUUID = (str: string): boolean => {
	const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
	return uuidRegex.test(str);
};

export enum Status {
	Pending = "Pending",
	Accepted = "Accepted",
	Rejected = "Rejected",
	Returned = "Returned"
}

/**
 * Checks whether a given string is a valid status string from the predefined Status enum.
 *
 * @param {string} string - The string to be checked for a valid status.
 * @returns {boolean} - Returns true if the string is a valid status, otherwise false.
 */
export const isStatusString = (string: string): boolean => {
	switch (string) {
		case Status.Pending:
		case Status.Accepted:
		case Status.Rejected:
		case Status.Returned:
			return true;
		default:
			return false;
	}
};

/**
 * Validates an email address using a regular expression.
 *
 * @param {string} email - The email address to be validated.
 * @returns {boolean} - Returns true if the email address is valid, otherwise false.
 */
export const validateEmail = (email: string): boolean => {
	const emailRegex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;
	return emailRegex.test(email);
};

/**
 * Validates registration data for association registration.
 *
 * @param {{
 *   association_name?: string;
 *   association_website_url?: string;
 *   contact_person?: string;
 *   email?: string;
 *   information?: string;
 * }} - The registration data to be validated.
 * @returns {boolean} - Returns true if the registration data is valid, otherwise false.
 */
export function validateRegistrationData(data: {
	association_name?: string;
	association_website_url?: string;
	contact_person?: string;
	email?: string;
	information?: string;
}): boolean {
	const propertiesToCheck = [
		"association_name",
		"association_website_url",
		"contact_person",
		"email",
		"information"
	];
	const hasAtLeastOneProperty = propertiesToCheck.some((property) => data[property] !== undefined);
	if (!hasAtLeastOneProperty) {
		return false;
	}
	if (data.email) {
		return validateEmail(data.email);
	}
	return propertiesToCheck.every((property) => {
		const value = data[property];
		return value === undefined || (typeof value === "string" && value.trim() !== "");
	});
}

/**
 * Validates application data to ensure that all values are non-empty strings.
 *
 * @param {object} data - The application data to be validated.
 * @returns {boolean} - Returns true if all values in the application data are non-empty strings, otherwise false.
 */
export function validateApplicationData(data: any): boolean {
	return Object.values(data).every((value) => {
		if (typeof value === "string" && value.trim() === "") {
			return false;
		}
		return true;
	});
}
