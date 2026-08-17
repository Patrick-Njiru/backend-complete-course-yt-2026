import express from "express";

const router = express.Router();

router.get("/", (_req, res) => {
	res.json({ httpMethod: "get" });
});

router.post("/", (_req, res) => {
	res.json({ httpMethod: "post" });
});

router.put("/", (_req, res) => {
	res.json({ httpMethod: "put" });
});

router.delete("/", (_req, res) => {
	res.json({ httpMethod: "delete" });
});

export default router;
