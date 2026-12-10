import express from "express";
import { GoogleGenAI } from "@google/genai";

const router = express.Router();

const planSchema = {
    type: "OBJECT",
    properties: {
        planTitle: {
            type: "STRING"
        },
        overview: {
            type: "STRING"
        },
        days: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    day: {
                        type: "STRING"
                    },
                    date: {
                        type: "STRING"
                    },
                    focus: {
                        type: "STRING"
                    },
                    sessions: {
                        type: "ARRAY",
                        items: {
                            type: "OBJECT",
                            properties: {
                                subject: {
                                    type: "STRING"
                                },
                                topic: {
                                    type: "STRING"
                                },
                                durationMinutes: {
                                    type: "INTEGER"
                                },
                                activity: {
                                    type: "STRING"
                                }
                            },
                            required: [
                                "subject",
                                "topic",
                                "durationMinutes",
                                "activity"
                            ]
                        }
                    }
                },
                required: [
                    "day",
                    "date",
                    "focus",
                    "sessions"
                ]
            }
        }
    },
    required: [
        "planTitle",
        "overview",
        "days"
    ]
};

function getLocalDate() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

router.post("/", async (req, res) => {
    try {
        const { subjects, hours, deadline, difficulty } = req.body;

        if (!subjects?.trim() || !hours || !deadline || !difficulty) {
            return res.status(400).json({
                error: "Please provide all study details."
            });
        }

        const availableHours = Number(hours);

        if (
            !Number.isFinite(availableHours) ||
            availableHours < 1 ||
            availableHours > 16
        ) {
            return res.status(400).json({
                error: "Study hours must be between 1 and 16."
            });
        }

        const today = getLocalDate();

        if (deadline < today) {
            return res.status(400).json({
                error: "Please select today or a future deadline."
            });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({
                error: "Gemini API key is missing from the backend environment."
            });
        }

        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

        const prompt = `
You are an expert personal study planning assistant.

Create a practical and personalized study schedule.

STUDENT DETAILS:
Subjects: ${subjects}
Available study hours per day: ${availableHours}
Start date: ${today}
Deadline: ${deadline}
Difficulty level: ${difficulty}

RULES:
1. Start on ${today}. Never create dates before this date.
2. End on or before ${deadline}.
3. Use valid calendar dates in YYYY-MM-DD format.
4. Create one entry for each day in the requested study period.
5. Divide the available study time into manageable sessions.
6. Do not exceed ${availableHours} study hours per day.
7. Include revision and short breaks where appropriate.
8. Give more attention to difficult subjects.
9. Distribute study time fairly across the subjects.
10. Include specific topics and practical activities.
11. Avoid generic advice and long essays.
12. Keep each day's plan concise and realistic.
13. Each session duration must be a positive number of minutes.
14. Return only data matching the requested JSON structure.

The total duration of all sessions on a day must not exceed
${availableHours * 60} minutes.
`;

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: planSchema,
                maxOutputTokens: 8192,
                temperature: 0.4
            }
        });

        const responseText = response.text;

        if (!responseText) {
            throw new Error("Gemini returned an empty response.");
        }

        const plan = JSON.parse(responseText);

        if (
            !plan ||
            !plan.planTitle ||
            !plan.overview ||
            !Array.isArray(plan.days)
        ) {
            throw new Error("Gemini returned an incomplete study plan.");
        }

        console.log("Generated plan successfully:", plan.planTitle);
        console.log("Number of days:", plan.days.length);

        return res.json({ plan });
    } catch (error) {
        console.error("AI Planner error:", error);

        const isTemporaryError =
            error.status === 503 ||
            error.status === 429 ||
            error.status === 500;

        return res.status(isTemporaryError ? 503 : 500).json({
            error: isTemporaryError
                ? "The AI service is temporarily busy. Please try again in a minute."
                : error.message || "Unable to generate study plan."
        });
    }
});

export default router;