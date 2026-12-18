"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Role = "user" | "model";

type ChatMessage = {
  role: Role;
  text: string;
};

const suggestions = [
  "Explain REST APIs simply",
  "Write a Python function to reverse a string",
  "Give me 3 project ideas",
];

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const messagesRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = messagesRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [messages, busy]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (busy || !trimmed) return;

    setBusy(true);
    setInput("");

    const userMessage: ChatMessage = { role: "user", text: trimmed };
    const replyMessage: ChatMessage = { role: "model", text: "" };
    const history = [...messages, userMessage];

    setMessages([...history, replyMessage]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });

      if (!response.ok) throw new Error(`Backend returned ${response.status}`);
      if (!response.body) throw new Error("Streaming is not supported");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        setMessages((current) =>
          current.map((message, index) =>
            index === current.length - 1
              ? { ...message, text: message.text + chunk }
              : message
          ),
        );
      }

      setMessages((current) => {
        const finalMessage = current[current.length - 1];
        if (finalMessage.text.length === 0) {
          throw new Error("The backend returned an empty reply");
        }
        return current;
      });
    } catch (error) {
      setMessages((current) =>
        current.filter((message) => message !== replyMessage),
      );
      setInput(trimmed);
      window.alert("Couldn't get a reply. Is the Python backend running?");
      console.error(error);
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(input);
  }

  function clearChat() {
    if (!busy) setMessages([]);
  }

  return (
    <div className="app">
      <header>
        <div className="logo" aria-hidden="true">✦</div>
        <div>
          <h1>Noori Chat</h1>
          <small>{busy ? "typing…" : "online"}</small>
        </div>
        <button className="ghost" onClick={clearChat} disabled={busy}>
          New chat
        </button>
      </header>

      <main id="messages" ref={messagesRef}>
        {messages.length === 0 && (
          <section className="welcome">
            <h2>How can I help you today?</h2>
            <div className="chips">
              {suggestions.map((suggestion) => (
                <button key={suggestion} onClick={() => void send(suggestion)}>
                  {suggestion}
                </button>
              ))}
            </div>
          </section>
        )}

        {messages.map((message, index) => (
          <div className={`row ${message.role}`} key={index}>
            <div className="bubble">
              {message.text.length === 0 ? (
                <span className="dots" aria-label="Assistant is typing">
                  <i /><i /><i />
                </span>
              ) : (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {message.text}
                </ReactMarkdown>
              )}
            </div>
          </div>
        ))}
      </main>

      <form onSubmit={submit}>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Type a message…"
          maxLength={4000}
          autoComplete="off"
          aria-label="Chat message"
        />
        <button
          type="submit"
          disabled={busy || input.trim().length === 0}
          aria-label="Send message"
        >
          ➤
        </button>
      </form>
    </div>
  );
}
