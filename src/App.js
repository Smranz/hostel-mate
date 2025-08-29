// src/App.js
import React, { useState, useRef, useEffect } from "react";
import { useSpeechSynthesis, useSpeechRecognition } from "react-speech-kit";

export default function App() {
  const [messages, setMessages] = useState([
    { role: "bot", content: "Hi! I'm Hostel Mate. How can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const threadRef = useRef(null);

  const { speak, speaking, cancel } = useSpeechSynthesis();
  const { listen, listening, stop } = useSpeechRecognition({
    onResult: (result) => {
      setInput(result);
    },
  });

  useEffect(() => {
    // Scroll to bottom when new message arrives
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Add user message
    const userMsg = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);

    // Clear input
    setInput("");

    try {
      const response = await fetch("http://127.0.0.1:8000/chat/text/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg.content }),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const botMsg = { role: "bot", content: data.response };
      setMessages((prev) => [...prev, botMsg]);

      // Speak bot message
      speak({ text: data.response });
    } catch (err) {
      const errMsg = { role: "bot", content: "Error: " + err.message };
      setMessages((prev) => [...prev, errMsg]);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") sendMessage(e);
  };

  return (
    <div className="hm-root">
      {/* Full Shell Layout */}
      <div className="hm-shell">
        
        {/* Left Sidebar */}
        <div className="hm-left">
          <h3>Chats</h3>
          <p>Sidebar content goes here</p>
        </div>

        {/* Center Chat Panel */}
        <div className="hm-center">
          <div className="hm-chathead">
            <div className="hm-chathead-left">
              <div className="hm-title">Hostel Mate</div>
              <div className="hm-sub">Your Hostel Finder Assistant</div>
            </div>
          </div>

          <div className="hm-thread" ref={threadRef}>
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`hm-bubble ${msg.role === "user" ? "me" : "other"}`}
              >
                <div>{msg.content}</div>
              </div>
            ))}
          </div>

          <div className="hm-composer">
            <div className="hm-composer-left">
              <button
                className="icon"
                onMouseDown={() => listen()}
                onMouseUp={() => stop()}
              >
                {listening ? "🎙️ Listening..." : "🎤"}
              </button>
              <button className="icon" onClick={() => cancel()}>
                🔇
              </button>
            </div>

            <input
              className="hm-input"
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />

            <button className="hm-send" onClick={sendMessage}>
              ➤
            </button>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="hm-right">
          <h3>Notifications</h3>
          <p>Right sidebar content here</p>
        </div>
      </div>
    </div>
  );
}
