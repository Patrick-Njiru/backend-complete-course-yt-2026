import { z } from "zod";

const addToWatchlistSchema = z.object({
	movieId: z.uuid(),
	status: z
		.enum(
			["PLANNED", "WATCHING", "COMPLETED", "DROPPED"],
			// "Status must be one of: PLANNED, WATCHING, COMPLETED, DROPPED",
			{
				error: () => ({
					message: "Status must be one of: PLANNED, WATCHING, COMPLETED, DROPPED",
				}),
			},
		)
		.optional(),
	// Will convert strings into numbers before checking if they are integers
	rating: z.coerce
		.number()
		.int("Rating must be an integer")
		.min(1, "Rating must be  between 1 and 10")
		.max(10, "Rating must be  between 1 and 10")
		.optional(),
	notes: z.string("Notes must be a string").optional(),
});

export { addToWatchlistSchema };
