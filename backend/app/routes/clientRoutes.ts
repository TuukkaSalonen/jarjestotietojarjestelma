import express from "express";
// import { getClient } from "../controllers/clientController.js";

const clientRoutes = express.Router({ mergeParams: true });

// Don't add swagger. Route does not work: here in case needed later -> jtj-client needs view-clients role
// clientRoutes.get("/:clientId", getClient);

export default clientRoutes;
