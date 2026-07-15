import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));

function clean(value, maxLength) {
  return String(value || "").trim().slice(0, maxLength);
}

app.post("/api/generate", async (req, res) => {
  try {
    const name = clean(req.body.name, 80);
    const role = clean(req.body.role, 100);
    const company = clean(req.body.company, 100);
    const skills = clean(req.body.skills, 500);
    const jobDescription = clean(req.body.jobDescription, 2500);

    if (!name || !role || !company || !skills || !jobDescription) {
      return res.status(400).json({
        error: "Please fill in all fields before generating the cover letter."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Gemini API key is missing. Add GEMINI_API_KEY to your .env file."
      });
    }

    const prompt = `You are an expert career-writing assistant.

Write a professional, tailored cover letter using only the information provided below.

Candidate name: ${name}
Job role: ${role}
Target company: ${company}
Key skills: ${skills}
Job description: ${jobDescription}

Requirements:
- Use a confident but honest professional tone.
- Keep it concise: approximately 250 to 350 words.
- Include a greeting, introduction, skill alignment, company interest, and closing.
- Do not invent work experience, qualifications, achievements, addresses, dates, or contact details.
- Avoid headings, markdown symbols, bullet points, and placeholders.
- Return only the final cover letter text.`;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      GEMINI_MODEL
    )}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 900
        }
      })
    });

    const data = await response.json();

    if (!response.ok) {
      const apiMessage = data?.error?.message || "Gemini API request failed.";
      throw new Error(apiMessage);
    }

    const coverLetter = data?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();

    if (!coverLetter) {
      throw new Error("Gemini returned an empty response. Please try again.");
    }

    res.json({ coverLetter });
  } catch (error) {
    console.error("Generation error:", error.message);
    res.status(500).json({
      error: error.message || "Unable to generate the cover letter right now."
    });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", model: GEMINI_MODEL });
});

app.use((req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`CoverCraft AI is running at http://localhost:${PORT}`);
});
