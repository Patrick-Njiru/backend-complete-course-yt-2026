import express from "express";
import {
	addToWatchlist,
	removeFromWatchlist,
	updateWatchlist,
} from "../controllers/watchlistController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import { addToWatchlistSchema } from "../validators/watchlistValidators.js";

const router = express.Router();

// Will run before the other requests for authentication/authorization
router.use(authMiddleware);

router.post("/", validateRequest(addToWatchlistSchema), addToWatchlist);
router.delete("/:id", removeFromWatchlist);
router.put("/:id", updateWatchlist);

//* Use the following if you want the middleware to only apply to a particular request
// router.post("/", middleware, addToWatchlist);

export default router;
