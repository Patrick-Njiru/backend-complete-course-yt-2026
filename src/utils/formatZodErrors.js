export default function formatZodErrors(error) {
	return (
		error?.issues.map(({ path: [field], message }) => {
			return { field, message };
		}) || [{ general: "Unspecified validation error(s) encountered" }]
	);
}
