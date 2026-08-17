import { prisma } from "../config/db.js";
import jwt from "jsonwebtoken";

// Read the token from the request
// Check if token is valid
const authMiddleware = async (req, res, next) => {
	console.log("Auth middleware reached");
	const authorizationKey = req.headers.authorization ?? "";

	let token;

	if (authorizationKey && authorizationKey.startsWith("Bearer")) {
		token = authorizationKey.split(" ")[1]; // ["Bearer", "ajdjijdfijdfdf"]
	} else if (req.cookies?.jwt) {
		token = req.cookies.jwt;
	}

	if (!token) {
		return res.status(401).json({ error: "Not authorized, no token provided" });
	}

	try {
		// Verify token and extract userId
		const decoded = jwt.verify(token, process.env.JWT_SECRET);

		const user = await prisma.user.findUnique({
			where: { id: decoded.id },
		});

		if (!user) return res.status(401).json({ error: "User no longer exists" });

		// set this for userId retrieval where needed in following requests.
		req.user = user;

		// Proceed with request
		next();
	} catch (error) {
		res.status(401).json({ error: "Not authorized, token failed" });
	}
};

export default authMiddleware;
