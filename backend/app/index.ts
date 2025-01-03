// Import packages.
import express from "express";
import swaggerUI from "swagger-ui-express";
import swaggerSpec from "./utils/swagger.js";
import expressSession from "express-session";
import passport from "passport";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import "dotenv/config";

// Import routes.
import roleRoutes from "./routes/roleRoutes.js";
import clientRoutes from "./routes/clientRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import associationRoutes from "./routes/associationRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import db from "./dbConnection.js";
import authRoutes from "./routes/authRoutes.js";
import { initPassportStrategy } from "./utils/authentication.js";

export const app = express();
const database = await db();

// Origins have to be explicitly declared if credentials are to be passed with requests.
// i.e. We cannot use just "*" for allowed origins.
let allowedOrigins: string[] = [];
if (process.env.ALLOWED_ORIGINS) {
	allowedOrigins = JSON.parse(process.env.ALLOWED_ORIGINS);
} else {
	throw Error(
		"Allowed origins are not set for backend. Environment variable has to be set for those. See docker-compose file for more info."
	);
}
app.use(
	cors({
		origin: (origin: string, callback) => {
			// allow requests with no origin
			// (like mobile apps or curl requests)
			if (!origin) {
				callback(null, true);
				return;
			}
			if (!allowedOrigins.includes(origin)) {
				const msg = `The CORS policy for this site does not allow access from the specified Origin: ${origin}`;
				callback(new Error(msg), false);
				return;
			}
			callback(null, true);
		},
		credentials: true
	})
);

// Add morgan for debugging and other needed middleware
app.use(morgan(":method :url :status :res[content-length] - :response-time ms user: :req[user]"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
// app.use(cookieParser());

// const memoryStore = new expressSession.MemoryStore();

// Initialize passport.
let sessionSecret = "keyboard cat";
if (process.env.NODE_ENV === "production") {
	if (process.env.PROD_SESSION_SECRET) {
		sessionSecret = process.env.PROD_SESSION_SECRET;
	} else {
		throw Error("session secret not set for production environment");
	}
}
app.use(
	expressSession({
		secret: `${sessionSecret}`,
		resave: false,
		saveUninitialized: false
	})
);
app.use(passport.initialize());
app.use(passport.session());

// Serve routes.
app.use("/auth", authRoutes);
app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(swaggerSpec));
app.use("/api/:realm/roles", roleRoutes);
app.use("/api/:realm/clients", clientRoutes);
app.use("/api/:realm/users", userRoutes);
app.use("/api/:realm/associations", associationRoutes);
app.use("/api/:realm/applications", applicationRoutes);

// Initialize authentication.
await initPassportStrategy();

// Serve static assets from 'frontend-dist:app/dist' in production.
if (process.env.NODE_ENV === "production") {
	// Serve your test HTML snippet in development.
	app.get("/", (req, res) => {
		res.send(`
            <html>
                <head>
                    <title>JTJ - Backend Production</title>
                </head>
                <body>
                    <h1>Welcome to the Simple Express App!</h1>
                    <p>This is for the JTJ project.</p>
                    <p>This is a static HTML snippet served by Express on port 3000.</p>
                    <h2 style="color: orange;">This is the PRODUCTION version.</h2>
                </body>
            </html>
        `);
	});
} else {
	// Serve your test HTML snippet in development.
	app.get("/", (req, res) => {
		res.send(`
            <html>
                <head>
                    <title>JTJ - Backend Development</title>
                </head>
                <body>
                    <h1>Welcome to the Simple Express App!</h1>
                    <p>This is for the JTJ project.</p>
                    <p>This is a static snippet served by Express on port 3000.</p>
                    <h2 style="color: blue;">This is the DEVELOPMENT version.</h2>
                </body>
            </html>
        `);
	});
}
