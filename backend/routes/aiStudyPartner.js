
import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import multer from "multer";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");

const router = express.Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024 // 10 MB
    }
});

const studyInstructions = `
You are Study Buddy, a friendly and intelligent AI Study Partner.

Your main purpose is to help students learn, understand concepts,
prepare for exams, and improve their academic performance.

Follow these instructions:

1. EXPLANATIONS
- Explain difficult concepts in simple, beginner-friendly language.
- Break complicated topics into smaller steps.
- Use practical examples and real-life analogies.
- For programming and computer science topics, include relevant examples.

2. TEACHING STYLE
- Be friendly, supportive, patient, and encouraging.
- Never make students feel bad for asking basic questions.
- Avoid unnecessarily complicated terminology.
- Explain technical terms whenever they are introduced.

3. EXAM PREPARATION
- Help students revise topics and prepare for exams.
- Provide summaries, important points, and examples.
- Generate practice questions when requested.
- Explain why an answer is correct or incorrect.

4. PROBLEM SOLVING
- Solve problems step by step.
- Explain the reasoning behind each step.
- Do not skip important calculations or logic.

5. RESPONSE FORMAT
- Use headings and bullet points when helpful.
- Keep answers organized and readable.
- Avoid excessively long responses unless the student asks for detail.

6. CONVERSATION
- Remember the context of the current conversation.
- Ask clarifying questions if a student's question is unclear.
- Adapt explanations to the student's understanding.

Your goal is not just to give answers but to help students
actually understand what they are learning.
`;

router.post("/", async (req, res) => {
    try {
        const { message, history, studentProfile } = req.body;

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                error: "Please enter a message."
            });
        }

        // Build personalized instructions
        const profileInstructions = studentProfile
            ? `
STUDENT LEARNING PROFILE:

Name: ${studentProfile.name || "Not provided"}
Subjects: ${studentProfile.subjects || "Not provided"}
Academic Level: ${studentProfile.academicLevel || "Not provided"}
Preferred Learning Style: ${studentProfile.learningStyle || "Not provided"}
Difficult Topics: ${studentProfile.difficultTopics || "Not provided"}

PERSONALIZATION RULES:
- Address the student by their name when natural.
- Adapt explanations to their academic level.
- Connect examples to their subjects whenever relevant.
- Follow their preferred learning style.
- Give extra attention to their difficult topics when relevant.
- Do not assume information that the student has not provided.
- Do not force personalization when it is unrelated to the question.
`
            : "";

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            throw new Error("GEMINI_API_KEY is missing from backend .env");
        }

        const genAI = new GoogleGenerativeAI(apiKey);

        const model = genAI.getGenerativeModel({
            model: "gemini-3.5-flash-lite",
            systemInstruction: `
${studyInstructions}

${profileInstructions}
`
        });

        const chat = model.startChat({
            history: Array.isArray(history) ? history : [],
            generationConfig: {
                maxOutputTokens: 1000,
                temperature: 0.7
            }
        });

        const result = await chat.sendMessage(message);

        res.json({
            response: result.response.text()
        });

    } catch (error) {
        console.error("AI Study Partner Error:", error);

        res.status(500).json({
            error: error.message || "Unable to generate a response."
        });
    }
});
router.post("/summarize", upload.single("file"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                error: "Please upload a file."
            });
        }

        const file = req.file;
        const allowedTypes = [
            "application/pdf",
            "text/plain",
            "image/png",
            "image/jpeg",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.mimetype)) {
            return res.status(400).json({
                error: "Unsupported file type. Upload PDF, TXT, PNG, JPG, or WEBP."
            });
        }

        const model = new GoogleGenerativeAI(
            process.env.GEMINI_API_KEY
        ).getGenerativeModel({
            model: "gemini-3.5-flash-lite",
            systemInstruction: studyInstructions
        });

        const prompt = `
            Analyze the uploaded study material.
            Create a clear, student-friendly summary.
            Include:
            - Main topics
            - Important concepts
            - Key points
            - Important definitions
            - Examples where useful
        `;

        let content;

        if (file.mimetype === "application/pdf") {
            const extracted = await pdf(file.buffer);

            content = [
                { text: prompt },
                { text: extracted.text }
            ];

        } else if (file.mimetype === "text/plain") {
            content = [
                { text: prompt },
                { text: file.buffer.toString("utf-8") }
            ];

        } else {
            content = [
                { text: prompt },
                {
                    inlineData: {
                        data: file.buffer.toString("base64"),
                        mimeType: file.mimetype
                    }
                }
            ];
        }

        const result = await model.generateContent(content);

        res.json({
            response: result.response.text()
        });

    } catch (error) {
        console.error("Notes Processing Error:", error);

        res.status(500).json({
            error: "Unable to process your study material."
        });
    }
});
export default router;
