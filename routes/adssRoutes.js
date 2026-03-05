import express from "express";
import pool from "../config/db.js";
import { calculateADSSScore } from "../utils/adssLogic.js";

const router = express.Router();

router.post("/adss/onboarding", async (req, res) => {
    const { userId, responses } = req.body;

    try {
        // Check if assessment already exists
        const existing = await pool.query(
            "SELECT * FROM adss_onboarding_assessment WHERE user_id = $1",
            [userId]
        );

        if (existing.rows.length > 0) {
            return res.status(400).json({
                message: "ADSS assessment already completed"
            });
        }

        // Calculate ADSS
        const { score, distressLevel } = calculateADSSScore(responses);

        // Save assessment
        await pool.query(
            `INSERT INTO adss_onboarding_assessment 
             (user_id, emotional_score, distress_level)
             VALUES ($1, $2, $3)`,
            [userId, score, distressLevel]
        );

        res.status(201).json({
            message: "ADSS onboarding assessment completed",
            distressLevel
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Server error" });
    }
});

export default router;
