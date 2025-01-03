import swaggerJsDoc from "swagger-jsdoc";

const options: swaggerJsDoc.Options = {
	definition: {
		openapi: "3.0.0",
		info: {
			title: "JTJ API Docs",
			version: "0.0.1"
		}
	},
	apis: ["./app/routes/*.ts"]
};

const swaggerSpec = swaggerJsDoc(options);

export default swaggerSpec;
