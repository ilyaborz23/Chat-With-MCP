import { McpServer } from "@modelcontextprotocol/server";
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

await server.connect(new StdioServerTransport());