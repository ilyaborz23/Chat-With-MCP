export default function About() {
  return (
    <main className="about">
      <h1>About</h1>
      <p>
        A chat website with memory. Every conversation is saved in a database, and
        the AI can search past conversations with MCP tools.
      </p>

      <h2>Technologies</h2>
      <ul>
        <li>React, Vite and react-router-dom</li>
        <li>Node.js and Express</li>
        <li>Google Gemini</li>
        <li>Model Context Protocol (MCP)</li>
        <li>Postgres on Neon</li>
      </ul>

      <h2>MCP tools</h2>
      <ul>
        <li><code>list_conversations</code>: the 10 most recent conversations</li>
        <li><code>get_conversation</code>: all messages of one conversation</li>
        <li><code>search_messages</code>: search messages by text</li>
        <li><code>conversation_stats</code>: number of conversations and messages</li>
        <li><code>delete_conversation</code>: delete a conversation after confirmation</li>
      </ul>

      <h2>Author</h2>
      <p>Ilya B., MCP course project, braintop.ai</p>
    </main>
  );
}