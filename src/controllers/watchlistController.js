import { prisma } from "../config/db.js";

const addToWatchlist = async (req, res) => {
	const { movieId, status, rating, notes } = req.body;
	const userId = req.user.id;

	// Verify movie exists
	const movie = await prisma.movie.findUnique({ where: { id: movieId } });

	if (!movie) return res.status(404).json({ error: "Movie not found" });

	// Check if movie is already added in Watchlist
	const existingInWatchlist = await prisma.watchlistItem.findUnique({
		where: { userId_movieId: { userId, movieId } },
	});

	if (existingInWatchlist)
		return res.status(400).json({ error: "Movie already in the watchlist" });

	const watchlistItem = await prisma.watchlistItem.create({
		data: {
			userId,
			movieId,
			status: status || "PLANNED",
			rating,
			notes,
		},
	});

	return res.status(201).json({ status: "Success", data: { watchlistItem } });
};

const updateWatchlist = async (req, res) => {
	const { status, rating, notes } = req.body;
	const { id } = req.params;
	const userId = req.user.id;

	// Check if item exists
	const watchlistItem = await prisma.watchlistItem.findUnique({ where: { id } });

	if (!watchlistItem) return res.status(404).json({ error: "Watchlist Item not found" });

	// Verify ownership to ensure user can update
	if (watchlistItem.userId !== userId)
		return res.status(403).json({ error: "Not allowed to update this watchlist item" });

	// Validate update details
	const updateData = {};

	if (status) updateData.status = status.toUpperCase();
	if (rating) updateData.rating = rating;
	if (notes) updateData.notes = notes;

	const updatedItem = await prisma.watchlistItem.update({
		where: { id },
		data: updateData,
	});

	return res.status(201).json({ status: "Success", data: { watchlistItem: updatedItem } });
};

const removeFromWatchlist = async (req, res) => {
	const { id } = req.params;
	const userId = req.user.id;

	// Check if item exists
	const watchlistItem = await prisma.watchlistItem.findUnique({ where: { id } });

	if (!watchlistItem) return res.status(404).json({ error: "Watchlist Item not found" });

	// Verify ownership to ensure user can delete
	if (watchlistItem.userId !== userId)
		return res.status(403).json({ error: "Not allowed to remove this watchlist item" });

	await prisma.watchlistItem.delete({ where: { id } });

	return res.status(200).json({ status: "Success", message: "Movie removed from watchlist" });
};

export { addToWatchlist, removeFromWatchlist, updateWatchlist };
