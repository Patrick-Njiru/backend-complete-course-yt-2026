import formatZodErrors from "../utils/formatZodErrors.js";

export default function validateRequest(schema) {
	return (req, res, next) => {
		const result = schema.safeParse(req.body);

		if (!result.success) {
			console.error(result.error);
			return res.status(400).json({
				errors: formatZodErrors(result.error),
			});
		}

		next();
	};
}
