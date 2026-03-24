import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";
import cors from "cors";
import dotenv from "dotenv";

// Initialize environment variables from .env file
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-memory token store (for demo purposes)
const tokens = new Set<string>(["pc_live_demo_key_123456789"]);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Enable CORS for all origins (important for Cloudflare Pages or external API calls)
  app.use(cors());
  app.use(express.json());

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", version: "1.0.0", timestamp: new Date().toISOString() });
  });

  // Middleware to check PromptCraft Developer Key for public API
  const validateApiKey = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized: Missing or invalid token" });
    }
    const token = authHeader.split(" ")[1];
    if (!tokens.has(token)) {
      return res.status(403).json({ error: "Forbidden: Invalid developer key" });
    }
    next();
  };

  // Internal API: Token Management
  app.get("/api/tokens", (req, res) => {
    res.json({ tokens: Array.from(tokens) });
  });

  app.post("/api/tokens/generate", (req, res) => {
    const newToken = `pc_live_${crypto.randomBytes(16).toString("hex")}`;
    tokens.add(newToken);
    res.json({ token: newToken });
  });

  app.delete("/api/tokens/:token", (req, res) => {
    const { token } = req.params;
    if (tokens.has(token)) {
      tokens.delete(token);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Token not found" });
    }
  });

  // Public API v1: Enhance Prompt (Requires Developer Key)
  app.post("/api/v1/enhance", validateApiKey, async (req, res) => {
    const {
      prompt,
      model = "llama-3.3-70b-versatile"
    } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    try {
      const result = await performEnhancement(req.body);
      res.json({
        success: true,
        result,
        model,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error("Public API Error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Internal API: Enhance Prompt (Used by the UI)
  app.post("/api/enhance", async (req, res) => {
    const { prompt, refinementInstruction } = req.body;
    if (!prompt && !refinementInstruction) {
      return res.status(400).json({ error: "Prompt or instruction is required" });
    }
    try {
      const result = await performEnhancement(req.body);
      res.json({ result });
    } catch (error: any) {
      console.error("Groq Proxy Error:", error);
      res.status(500).json({ error: error.message || "Failed to enhance prompt" });
    }
  });

  async function performEnhancement(body: any) {
    const {
      prompt,
      settings,
      previousOutput,
      refinementInstruction,
      model = "llama-3.3-70b-versatile",
      maxTokens = 2048,
      topP = 1,
      negativePrompt = "",
      tone = "professional",
      outputFormat = "markdown",
      systemRole = "expert-prompt-engineer"
    } = body;

    // SECURE: Pulled from environment only. No hardcoded fallbacks.
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      throw new Error("Server Configuration Error: GROQ_API_KEY is missing.");
    }

    const {
      detail = 50,
      formality = 50,
      technicalDepth = 50,
      creativity = 50
    } = settings || {};

    const temperature = 0.1 + (creativity / 100) * 1.4;

    let messages = [];

    if (refinementInstruction && previousOutput) {
      messages = [
        {
          role: "system",
          content: `You are an ${systemRole.replace(/-/g, ' ')}. You are refining an existing prompt based on user feedback. Maintain the professional structure but apply the specific changes requested. Do not repeat yourself.`
        },
        {
          role: "user",
          content: `Current Prompt:\n${previousOutput}\n\nRefinement Instruction: ${refinementInstruction}`
        }
      ];
    } else {
      const systemPrompt = `You are an ${systemRole.replace(/-/g, ' ')}. Your task is to take a user's rough, informal, or unstructured prompt and transform it into a highly detailed, professional, and structured prompt. 
      Adjust your output based on these specific fine-tuning parameters (0-100 scale):
      - Detailedness/Comprehensiveness: ${detail}/100
      - Formality: ${formality}/100
      - Technical Depth: ${technicalDepth}/100
      Tone: ${tone}
      Output Format: ${outputFormat}
      ${negativePrompt ? `NEGATIVE CONSTRAINTS: ${negativePrompt}` : ""}
      Use Markdown formatting with clear sections like # Objective, # Features, # Constraints, # Output Format, and # Notes.`;

      messages = [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt }
      ];
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: temperature,
        max_tokens: maxTokens,
        top_p: topP,
      }),
    });

    const data: any = await response.json();
    if (data.error) throw new Error(data.error.message || "Groq API error");
    return data.choices[0].message.content;
  }

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();