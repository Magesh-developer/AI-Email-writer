import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(".")); // Serve frontend files from the same directory

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

app.post("/api/rewrite", async (req, res) => {
    const { emailText, tone, action } = req.body;

    if (!emailText) {
        return res.status(400).json({ error: "Email text is required" });
    }

    let prompt = `Rewrite the following email to sound ${tone}.`;

    if (action === "shorten") {
        prompt += " Make it significantly more concise.";
    } else if (action === "expand") {
        prompt += " Add more detail and elaborate on the points.";
    } else if (action === "summarize") {
        prompt += " Summarize the main points into a brief summary.";
    }

    prompt += `\n\nEmail:\n${emailText}`;

    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: "You are a professional email assistant that helps users rewrite emails with specific tones and actions."
                },
                { role: "user", content: prompt }
            ],
            temperature: 0.7,
        });

        const rewrittenText = completion.choices[0].message.content;
        res.json({ rewrittenText });
    } catch (error) {
        console.error("OpenAI API Error:", error);
        res.status(500).json({ error: "Failed to process the email. Please check your API key." });
    }
});

// For local development
if (process.env.NODE_ENV !== 'production') {
    app.listen(port, () => {
        console.log(`Server is running at http://localhost:${port}`);
    });
}

export default app;
