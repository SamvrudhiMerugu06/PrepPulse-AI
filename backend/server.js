const express = require("express");
const cors = require("cors");
const axios = require("axios");
const path = require("path");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const API_KEY = process.env.OPENROUTER_API_KEY;
const URL = "https://openrouter.ai/api/v1/chat/completions";

app.get("/health", (req, res) => {
    res.send("PrepPulse AI Backend Running 🚀");
});

// ==========================
// GENERATE QUESTIONS
// ==========================
app.post("/generate-questions", async (req, res) => {
    const { role, company, resume } = req.body;

    const prompt = `
Generate 5 interview questions for:
Role: ${role}
Company: ${company}
Resume: ${resume}

Return only the questions as plain text.
`;

    try {
        const response = await axios.post(
            URL,
            {
                model: "meta-llama/llama-3.1-8b-instruct",
                messages: [{ role: "user", content: prompt }]
            },
            {
                headers: {
                    Authorization: `Bearer ${API_KEY}`
                }
            }
        );

        const text = response.data.choices[0].message.content;
        res.json({ text });

    } catch (err) {
        console.log("Generate Error:", err.response?.data || err.message);
        res.status(500).json({ error: "Question generation failed" });
    }
});

// ==========================
// EVALUATE ANSWER
// ==========================
app.post("/evaluate", async (req, res) => {
    try {
        const { question, answer } = req.body;

        if (!question || !answer) {
            return res.status(400).json({
                error: "Question and answer are required"
            });
        }

        const prompt = `
Evaluate this interview answer.

Question: ${question}
Answer: ${answer}

Return ONLY JSON in this format:

{
  "score": 85,
  "confidence": "High",
  "summary": "Good technical understanding",
  "strengths": ["Clear explanation", "Good logic"],
  "weaknesses": ["Could be more detailed"],
  "suggestions": ["Add examples"]
}
`;

        const response = await axios.post(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                model: "openai/gpt-4o-mini",
                messages: [{ role: "user", content: prompt }]
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json"
                }
            }
        );

        let text = response.data.choices[0].message.content;

        text = text.replace(/```json/g, "")
                   .replace(/```/g, "")
                   .trim();

        const result = JSON.parse(text);

        res.json(result);

    } catch (error) {
        console.error("Evaluate API Error:", error.response?.data || error.message);

        res.status(500).json({
            error: "Failed to evaluate answer"
        });
    }
});

// ==========================
// FINAL REPORT
// ==========================
app.post("/final-report", async (req, res) => {
    try {
        const { evaluations } = req.body;

        if (!evaluations || evaluations.length === 0) {
            return res.status(400).json({
                error: "No evaluations provided"
            });
        }

        const prompt = `
You are an interview evaluator.

Analyze these interview evaluations:

${JSON.stringify(evaluations)}

Based on them, generate a FINAL interview report.

IMPORTANT:
- Calculate overallScore out of 100
- Calculate technicalDepth out of 100 based on technical correctness, logic, and depth of answers
- Decide confidenceLevel (Low/Medium/High)
- Decide readiness out of 10
- Summarize performance
- Mention strengths
- Mention weaknesses
- Give improvement suggestions
- Estimate hiringChance in percentage

Return ONLY valid JSON:

{
  "overallScore": 0,
  "technicalDepth": 0,
  "confidenceLevel": "",
  "readiness": 0,
  "summary": "",
  "strengths": [],
  "weaknesses": [],
  "improvements": [],
  "hiringChance": ""
}
`;

        const response = await axios.post(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                model: "openai/gpt-4o-mini",
                messages: [
                    {
                        role: "user",
                        content: prompt
                    }
                ]
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json"
                }
            }
        );

        let aiResponse = response.data.choices[0].message.content;

        aiResponse = aiResponse
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim();

        const finalReport = JSON.parse(aiResponse);

        if (finalReport.technicalDepth === undefined) {
            finalReport.technicalDepth = finalReport.overallScore;
        }

        res.json(finalReport);

    } catch (error) {
        console.error(
            "Final Report API Error:",
            error.response?.data || error.message
        );

        res.status(500).json({
            error: "Failed to generate final report"
        });
    }
});

// ==========================
// SERVE FRONTEND
// ==========================
app.use(express.static(path.join(__dirname, "../frontend")));

app.use((req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// ==========================
// START SERVER
// ==========================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
