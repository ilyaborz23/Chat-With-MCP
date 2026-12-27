import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { sql } from "./db.js";

const server = new McpServer({ name: "chat-history", version: "1.0.0" });

server.registerTool(
  "list_conversations",
  {
    description: "Returns the 10 most recent conversations: id, title, date and message count",
  },
  async () => {
    const rows = await sql`
      SELECT c.id, c.title, c.created_at, COUNT(m.id)::int AS message_count
      FROM conversations c
      LEFT JOIN messages m ON m.conversation_id = c.id
      GROUP BY c.id
      ORDER BY c.created_at DESC
      LIMIT 10
    `;
    return { content: [{ type: "text", text: JSON.stringify(rows, null, 2) }] };
  }
);
server.registerTool(
  "conversation_stats",
  {
    description: "Returns how many conversations and messages exist, and how many messages were written by the user and by the assistant",
  },
  async () => {
    const rows = await sql`
      SELECT
        (SELECT COUNT(*)::int FROM conversations) AS conversations,
        COUNT(*)::int AS messages,
        COUNT(*) FILTER (WHERE role = 'user')::int AS user_messages,
        COUNT(*) FILTER (WHERE role = 'assistant')::int AS assistant_messages
      FROM messages
    `;
    return { content: [{ type: "text", text: JSON.stringify(rows[0], null, 2) }] };
  }
);
server.registerTool(
  "get_conversation",
  {
    description: "Returns all messages of one conversation in order, including who wrote each message",
    inputSchema: z.object({
      id: z.number().int().describe("Conversation id"),
    }),
  },
  async ({ id }) => {
    const rows = await sql`
      SELECT role, content, created_at
      FROM messages
      WHERE conversation_id = ${id}
      ORDER BY id
    `;
    return { content: [{ type: "text", text: JSON.stringify(rows, null, 2) }] };
  }
);
server.registerTool(
  "search_messages",
  {
    description: "Finds messages that contain the given text and returns the conversation id of each one",
    inputSchema: z.object({
      text: z.string().min(1).describe("Text to search for"),
    }),
  },
  async ({ text }) => {
    const pattern = `%${text}%`;
    const rows = await sql`
      SELECT conversation_id, role, content, created_at
      FROM messages
      WHERE content ILIKE ${pattern}
      ORDER BY id DESC
      LIMIT 20
    `;
    return { content: [{ type: "text", text: JSON.stringify(rows, null, 2) }] };
  }
);
server.registerTool(
  "delete_conversation",
  {
    description: "Permanently deletes a conversation and all its messages. Call ONLY after the user explicitly confirmed the deletion in the chat. If they have not confirmed yet, ask them first",
    inputSchema: z.object({
      id: z.number().int().describe("Id of the conversation to delete"),
    }),
  },
  async ({ id }) => {
    const rows = await sql`DELETE FROM conversations WHERE id = ${id} RETURNING id`;
    const text = rows.length > 0 ? `Conversation ${id} was deleted` : `Conversation ${id} was not found`;
    return { content: [{ type: "text", text }] };
  }
);


await server.connect(new StdioServerTransport());