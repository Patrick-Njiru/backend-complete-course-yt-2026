import express from "express";
import { connectDB, disconnectDB } from "./config/db.js";
import { config } from "dotenv";

// Import routes
import movieRoutes from "./routes/movieRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import watchlistRoutes from "./routes/watchlistRoutes.js";

config();
connectDB();

const app = express();
const PORT = 5001;

// Body Parsing Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API ROUTES
app.use("/movies", movieRoutes);
app.use("/auth", authRoutes);
app.use("/watchlist", watchlistRoutes);

const server = app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
});

// Handle unhandled promise rejections (e.g., database connection errors)
process.on("unhandledRejection", (err) => {
	console.error("Unhandled Rejection:", err);

	server.close(async () => {
		await disconnectDB();
		process.exit(1);
	});
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
	console.error("Unhandled Exception:", err);

	server.close(async () => {
		await disconnectDB();
		process.exit(1);
	});
});

// Graceful shutdown
process.on("SIGTERM", (err) => {
	console.log("SIGTERM received, shutting down gracefully");

	server.close(async () => {
		await disconnectDB();
		process.exit(0);
	});
});

// GET, POST, PUT, DELETE

//* Four part of our API to separate in our API.
// AUTH - singin, signup
// MOVIE -  Getting all movies
// USER - Profile
// WATCH_LIST - Adding, deletion, updating
