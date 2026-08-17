import jwt from "jsonwebtoken";

const generateToken = (userId, res) => {
	const payload = { id: userId };

	// Use the CLI command 'openssl rand -base64 32' to generate the secret
	const token = jwt.sign(payload, process.env.JWT_SECRET, {
		expiresIn: process.env.JWT_EXPIRES_IN || 7,
	});

	res.cookie("jwt", token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		// Stop browser from sending this cookie on cross-site requests, ...
		// ...protecting against csrf attacks
		sameSite: "strict",
		maxAge: 24 * 60 * 60 * 1000 * 7, // 7 days
	});
	return token;
};

export { generateToken };
