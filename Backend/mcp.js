import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const client = new Client({ name: "chat-server", version: "1.0.0" });
await client.connect(new StdioClientTransport({ command: "node", args: ["index.js"] }));

const { tools } = await client.listTools();

export const functionDeclarations = tools.map((tool) => ({
  name: tool.name,
  description: tool.description,
  parametersJsonSchema: tool.inputSchema,
}));

export async function callTool(name, args) {
  console.log("Tool:", name, args);
  const result = await client.callTool({ name, arguments: args });
  return result.content.map((part) => part.text).join("\n");
}