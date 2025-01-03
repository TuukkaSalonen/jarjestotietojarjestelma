import { app } from "./app/index.js";

// Determine the port based on the environment
const PORT = process.env.NODE_ENV === "production" ? 3001 : 3000;

app.listen(PORT, () => {
	console.log(`Server is running on http://localhost:${PORT}`);
});
