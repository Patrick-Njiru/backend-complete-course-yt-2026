import bcrypt from "bcryptjs";
import { prisma } from "../config/db.js";
import { generateToken } from "../utils/generateToken.js";

const register = async (req, res) => {
	const { name, email, password } = req.body;

	try {
		const userExists = await prisma.user.findUnique({ where: { email } });

		if (userExists) {
			return res.status(400).json({ error: "User with this email already exists" });
		}

		// Hash password
		const salt = await bcrypt.genSalt(10);
		const hashedPassword = await bcrypt.hash(password, salt);

		// Create User
		const user = await prisma.user.create({
			data: {
				name,
				email,
				password: hashedPassword,
			},
		});

		//* Generate JWT token and set it in the cookies
		//* Use the HTTP only approach to prevent JS in the user's browser from accessing the token.
		const token = generateToken(user.id, res);

		res.status(201).json({
			status: "success",
			data: {
				user: { id: user.id, name, email },
				token,
			},
		});
	} catch (error) {
		console.error(error);

		return res.status(500).json({
			success: "false",
			error: process.env.NODE_ENV === "development" ? error.message : "Internal server error",
		});
	}
};

const login = async (req, res) => {
	try {
		const { email, password } = req.body;

		// Check if user email exists in the table
		const user = await prisma.user.findUnique({ where: { email } });

		if (!user) {
			return res.status(401).json({ error: "Invalid email or password" });
		}

		const isPasswordValid = await bcrypt.compare(password, user.password);

		if (!isPasswordValid) {
			return res.status(401).json({ error: "Invalid email or password" });
		}

		// Generate JWT token
		const token = generateToken(user.id, res);

		return res.status(200).json({
			status: "success",
			data: {
				user: { id: user.id, email: user.email },
				token,
			},
		});
	} catch (error) {
		console.error(error);

		return res.status(500).json({
			success: "false",
			error: process.env.NODE_ENV === "development" ? error.message : "Internal server error",
		});
	}
};

const logout = async (req, res) => {
	res.cookie("jwt", "", { expires: new Date(0), httpOnly: true });

	res.status(200).json({ status: "success", message: "Logged out successfully" });
};

export { register, login, logout };
