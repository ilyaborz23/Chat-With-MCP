import { useEffect, useRef, useState } from "react";
import "../App.css";

const API_URL = "http://localhost:3001";

async function post(path, body) {
  const response = await fetch(API_URL + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Something went wrong");
  return data;
}

export default function Chat() {
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const started = useRef(false);
  const bottom = useRef(null);

  async function startConversation() {
    setError("");
    try {
      const { id } = await post("/conversations");
      setConversationId(id);
      setMessages([]);
    } catch {
      setError("Cannot connect to the chat server");
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    startConversation();
  }, []);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(event) {
    event.preventDefault();
    const message = text.trim();
    if (!message || loading || !conversationId) return;

    setMessages((old) => [...old, { role: "user", content: message }]);
    setText("");
    setError("");
    setLoading(true);
    try {
      const { answer } = await post("/chat", { conversationId, message });
      setMessages((old) => [...old, { role: "assistant", content: answer }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="chat">
      <header className="chat-header">
        <button type="button" onClick={startConversation} disabled={loading}>
          New chat
        </button>
      </header>

      <main className="messages">
        {messages.length === 0 && <h1>What's on the agenda today?</h1>}
        {messages.map((message, index) => (
          <div key={index} className={`message ${message.role}`} dir="auto">
            {message.content}
          </div>
        ))}
        {loading && <div className="message assistant">Thinking...</div>}
        {error && <p className="error" role="alert">{error}</p>}
        <div ref={bottom} />
      </main>

      <form className="input-row" onSubmit={sendMessage}>
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Ask anything"
          aria-label="Message"
          dir="auto"
        />
        <button type="submit" disabled={loading || !conversationId || !text.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}