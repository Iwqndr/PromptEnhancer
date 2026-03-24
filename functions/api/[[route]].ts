interface Env {
  GROQ_API_KEY: string;
}

const tokens = new Set<string>(["pc_live_demo_key_123456789"]);

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);
  const path = url.pathname;

  // Simple CORS headers
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };

  // Handle preflight requests
  if (request.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Health check
    if (path === "/api/health") {
      return Response.json({ status: "ok", version: "1.2.0", platform: "Cloudflare" }, { headers: corsHeaders });
    }

    // Token Management
    if (path === "/api/tokens") {
      if (request.method === "GET") {
        return Response.json({ tokens: Array.from(tokens) }, { headers: corsHeaders });
      }
      if (request.method === "POST") {
        const newToken = `pc_live_${crypto.randomUUID().replace(/-/g, "")}`;
        tokens.add(newToken);
        return Response.json({ token: newToken }, { headers: corsHeaders });
      }
    }

    if (path.startsWith("/api/tokens/")) {
      if (request.method === "DELETE") {
        const token = path.split("/").pop();
        if (token && tokens.has(token)) {
          tokens.delete(token);
          return Response.json({ success: true }, { headers: corsHeaders });
        }
        return Response.json({ error: "Token not found" }, { status: 404, headers: corsHeaders });
      }
    }

    // Enhancement API
    if (path === "/api/enhance" || path === "/api/v1/enhance") {
      if (request.method !== "POST") {
        return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });
      }

      const body: any = await request.json();
      const apiKey = env.GROQ_API_KEY;

      if (!apiKey) {
        return Response.json({ error: "Server Configuration Error: Missing API Key" }, { status: 500, headers: corsHeaders });
      }

      const result = await performEnhancement(body, apiKey);
      return Response.json({ result, success: true }, { headers: corsHeaders });
    }

    return Response.json({ error: "Not found" }, { status: 404, headers: corsHeaders });
  } catch (error: any) {
    return Response.json({ error: error.message || "Internal Server Error" }, { status: 500, headers: corsHeaders });
  }
};

async function performEnhancement(body: any, apiKey: string) {
  const {
    prompt,
    settings,
    previousOutput,
    refinementInstruction,
    model = "llama-3.3-70b-versatile",
    maxTokens = 2048,
    topP = 1,
    tone = "professional",
    outputFormat = "markdown",
    systemRole = "expert-prompt-engineer"
  } = body;

  const {
    detail = 50,
    formality = 50,
    creativity = 50
  } = settings || {};

  const temperature = 0.1 + (creativity / 100) * 1.4;

  let messages = [];

  if (refinementInstruction && previousOutput) {
    messages = [
      {
        role: "system",
        content: `You are an ${systemRole.replace(/-/g, ' ')}. You are refining an existing prompt based on user feedback.`
      },
      {
        role: "user",
        content: `Current Prompt:\n${previousOutput}\n\nRefinement Instruction: ${refinementInstruction}`
      }
    ];
  } else {
    const systemPrompt = `You are an ${systemRole.replace(/-/g, ' ')}. Transform the user's prompt into a high-quality, professional, and structured prompt.
    Fine-tuning: Detail ${detail}/100, Formality ${formality}/100.
    Tone: ${tone}. Structure: Markdown.`;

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
