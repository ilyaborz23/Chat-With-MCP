import "dotenv/config";
import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";
import { sql } from "./db.js";
import { functionDeclarations, callTool } from "./mcp.js";

const app = express();
app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Deletion is allowed only if the assistant asked about this id and the user answered yes
function isDeleteConfirmed(history, id) {
  const question = history.at(-2);
  const answer = history.at(-1).content.trim();
  const askedAboutId =
    question?.role === "assistant" &&
    (question.content.match(/\d+/g) ?? []).includes(String(id));
  return askedAboutId && /^(כן|yes|да)(?=$|[\s,.!])/i.test(answer);
}

async function runTool(call, history) {
  const args = call.args ?? {};
  if (call.name === "delete_conversation" && !isDeleteConfirmed(history, args.id)) {
    return "Not deleted. Ask the user to confirm: mention the conversation id and ask them to answer yes.";
  }
  return callTool(call.name, args);
}

async function askGemini(history, conversationId) {
  const contents = history.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  for (let step = 0; step < 8; step++) {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
      config: {
        systemInstruction: `You are a helpful chat assistant. Answer in the user's language.
The current conversation id is ${conversationId}.
For questions about past conversations, use the tools. "Previous conversation" means the most recent one that is not the current one and has messages.
Before deleting a conversation, ask the user to confirm and mention its id.`,
        tools: [{ functionDeclarations }],
      },
    });

    const calls = response.functionCalls ?? [];
    if (calls.length === 0) return response.text || "No answer, please try again.";

    contents.push(response.candidates[0].content);
    const parts = [];
    for (const call of calls) {
      const result = await runTool(call, history);
      parts.push({ functionResponse: { id: call.id, name: call.name, response: { result } } });
    }
    contents.push({ role: "user", parts });
  }
  return "Too many steps, please try again.";
}

app.post("/conversations", async (req, res) => {
  const [row] = await sql`INSERT INTO conversations DEFAULT VALUES RETURNING id`;
  res.json({ id: row.id });
});

app.post("/chat", async (req, res) => {
  const { conversationId, message } = req.body ?? {};
  if (!Number.isInteger(conversationId) || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "conversationId and message are required" });
  }

  try {
    await sql`INSERT INTO messages (conversation_id, role, content) VALUES (${conversationId}, 'user', ${message})`;
    await sql`UPDATE conversations SET title = ${message.slice(0, 40)} WHERE id = ${conversationId} AND title IS NULL`;

    const history = await sql`SELECT role, content FROM messages WHERE conversation_id = ${conversationId} ORDER BY id`;
    const answer = await askGemini(history, conversationId);

    await sql`INSERT INTO messages (conversation_id, role, content) VALUES (${conversationId}, 'assistant', ${answer})`;
    res.json({ answer });
  } catch (error) {
    console.error(error);
    if (error.status === 429) {
      return res.status(429).json({ error: "Too many requests, wait a minute and try again" });
    }
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.listen(3001, () => console.log("Chat server: http://localhost:3001"));