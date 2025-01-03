import nodeMailer from "nodemailer";
import "dotenv/config";
import { validateEmail } from "./validation.js";

const Email = process.env.SMTPEMAIL ? process.env.SMTPEMAIL : "jtj@development.com";

// Transporter for email sending/receiving using mailcatcher.
const transporter = nodeMailer.createTransport({
	host: process.env.SMTPHOST ? process.env.SMTPHOST : "mailcatcher",
	port: process.env.SMTPPORT ? parseInt(process.env.SMTPPORT) : 1025,
	secure: false
});

/**
 * Sends an email to with the given data to the given email.
 * @param {object} info - Information for the email.
 * @returns {void}
 */
const sendEmail = async (info: any): Promise<void> => {
	if (validateEmail(info.to)) {
		try {
			await transporter.sendMail({
				from: Email,
				to: info.to,
				subject: info.subject,
				html: info.html
			});
		} catch (error) {
			console.log(error);
		}
	}
};

/**
 * Creates association registration application email html and other info and sends the email to the union.
 * @param {string} unionEmail - Union email where the email is sent to.
 * @param {object} associationData - Registration application information for the email.
 * @returns {void}
 */
export const sendRegistrationApplicationEmail = async (
	unionEmail: string,
	associationData: any
): Promise<void> => {
	const emailInfo = {
		to: unionEmail,
		subject: "Request for association registration", // TEMPLATES
		html: `<p>A new registration application has been submitted.</p>
		<br>
		<p>Association name: ${associationData.association_name}</p>
      	<p>Association web address: ${associationData.association_website_url}</p>
      	<p>Contact person: ${associationData.contact_person}</p>
      	<p>Email: ${associationData.email}</p>
      	<p>Additional information: ${associationData.information}</p>
		<p>Send date: ${associationData.send_date}</p>
    `
	};
	await sendEmail(emailInfo);
};

/**
 * Creates association registration received application email html and other info and sends the email to the applier.
 * @param {object} applicationData - Registration application information for the email.
 * @returns {void}
 */
export const sendRegistrationReceivedEmail = async (applicationData: any): Promise<void> => {
	const emailInfo = {
		to: applicationData.email,
		subject: "Your registration application has been received", // TEMPLATES
		html: `<p>Hello,</p>
		<p>Your registration application has been received.</p>
		<br>
		<p>Application ID: ${applicationData.id}</p>
		<p>Association name: ${applicationData.association_name}</p>
      	<p>Association web address: ${applicationData.association_website_url}</p>
      	<p>Contact person: ${applicationData.contact_person}</p>
      	<p>Additional information: ${applicationData.information}</p>
		<p>Send date: ${applicationData.send_date}</p>
    `
	};
	await sendEmail(emailInfo);
};

/**
 * Creates association registration application updated email html and other info and sends the email to the applier.
 * @param {object} applicationData - Registration application information for the email.
 * @returns {void}
 */
export const sendRegistrationUpdatedEmailtoUser = async (applicationData: any): Promise<void> => {
	const emailInfo = {
		to: applicationData.email,
		subject: "Your registration application has been updated", // TEMPLATES
		html: `<p>Hello,</p>
		<p>Your registration application has been updated.</p>
		<br>
		<p>Application ID: ${applicationData.id}</p>
		<p>Association name: ${applicationData.association_name}</p>
      	<p>Association web address: ${applicationData.association_website_url}</p>
      	<p>Contact person: ${applicationData.contact_person}</p>
      	<p>Additional information: ${applicationData.information}</p>
		<p>Update date: ${applicationData.send_date}</p>
    `
	};
	await sendEmail(emailInfo);
};

/**
 * Creates association registration application updated email html and other info and sends the to the union.
 * @param {string} unionEmail - Union email where the email is sent to.
 * @param {object} associationData - Registration application information for the email.
 * @returns {void}
 */
export const sendRegistrationUpdatedEmailtoUnion = async (
	unionEmail: string,
	applicationData: any
): Promise<void> => {
	const emailInfo = {
		to: unionEmail,
		subject: "An association registration application has been updated", // TEMPLATES
		html: `<p>An association registration application has been updated.</p>
		<br>
		<p>Updated information:</p>
		<p>Association name: ${applicationData.association_name}</p>
      	<p>Association web address: ${applicationData.association_website_url}</p>
      	<p>Contact person: ${applicationData.contact_person}</p>
		<p>Email: ${applicationData.email}</p>
      	<p>Additional information: ${applicationData.information}</p>
		<p>Update date: ${applicationData.send_date}</p>
    `
	};
	await sendEmail(emailInfo);
};

/**
 * Creates association registration application resolved email html and other info and sends the to the applier.
 * @param {string} associationEmail - Applier email where the email is sent to.
 * @param {object} data - Registration application information for the email.
 * @returns {void}
 */
export const sendRegistrationResolvedEmail = async (
	associationEmail: string,
	data: any
): Promise<void> => {
	const emailInfo = {
		to: associationEmail,
		subject: `Your application has been resolved`, // TEMPLATES
		html: `<p>Hello,</p>
		<p> your application has been resolved. </p>
		<br>
		<p>Application: Registration</p>
		<p>Send date: ${data.send_date}</p>
      	<p>Decision: ${data.status}</p>`
	};
	await sendEmail(emailInfo);
};

/**
 * Creates application resolved email html and other info and sends the to the association.
 * @param {string} associationEmail - Union email where the email is sent to.
 * @param {object} data - Application information for the email.
 * @returns {void}
 */
export const sendApplicationResolvedEmail = async (
	associationEmail: string,
	data: any
): Promise<void> => {
	const commonBody = `
	  <p>Hello,</p>
	  <p>Your application has been resolved.</p>
	  <br>
	  <p>Application: ${data.application}</p>
	  <p>Send date: ${data.date}</p>
	  <p>Decision: ${data.decision}</p>
	`;

	let emailInfo = {};
	if (data.decision === "Accepted") {
		emailInfo = {
			to: associationEmail,
			subject: "Your application has been resolved", // TEMPLATES
			html: commonBody
		};
	} else {
		emailInfo = {
			to: associationEmail,
			subject: "Your application has been resolved", // TEMPLATES
			html: `${commonBody}<p>Comment: ${data.comment}</p>`
		};
	}

	await sendEmail(emailInfo);
};
