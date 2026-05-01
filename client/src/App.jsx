import { useEffect, useState } from "react";

const initialMessages = [
  {
    id: "welcome",
    sender: "bot",
    text: "Welcome to SoilGuard! Ask about soil health, crop choices, fertilizer advice, or sustainable farming tips.",
  },
];

function App() {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState("english");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [reportFeedback, setReportFeedback] = useState("");

  useEffect(() => {
    let storedSession = localStorage.getItem("soilguard-session");
    if (!storedSession) {
      storedSession = `soilguard-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      localStorage.setItem("soilguard-session", storedSession);
    }
    setSessionId(storedSession);
  }, []);

  async function sendMessage() {
    if (!input.trim()) return;

    const userMessage = { id: Date.now().toString(), sender: "user", text: input.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);
    setInput("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message: userMessage.text, language }),
      });

      const data = await response.json();
      const botMessage = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: data.reply || "Sorry, I couldn't get a response right now.",
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          sender: "bot",
          text: "There was a problem connecting to the AI service. Please try again later.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  async function handleReportUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    setReportFeedback("Uploading and analyzing report...");
    const formData = new FormData();
    formData.append("report", file);

    try {
      const response = await fetch("/api/upload-report", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();
      setReportFeedback(result.analysis || result.message || "Report processed.");
    } catch (error) {
      setReportFeedback("Failed to upload report. Please try again.");
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="app-tag">SoilGuard AI Assistant</p>
          <h1>Farm smarter with soil-friendly advice</h1>
        </div>
        <div className="language-card">
          <label htmlFor="language">Response language</label>
          <select
            id="language"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            <option value="english">English</option>
            <option value="hindi">Hindi</option>
            <option value="bengali">Bengali</option>
          </select>
        </div>
      </header>

      <main className="chat-container">
        <div className="messages-panel">
          {messages.map((msg) => (
            <div key={msg.id} className={`message ${msg.sender}`}>
              <div className="message-avatar">{msg.sender === "bot" ? "🌱" : "👩‍🌾"}</div>
              <div className="message-content">
                <p>{msg.text}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="message bot loading">
              <div className="message-avatar">🌱</div>
              <div className="message-content">
                <p>Thinking about the best farming advice...</p>
              </div>
            </div>
          )}
        </div>

        <div className="chat-actions">
          <div className="file-uploader">
            <label htmlFor="report-upload">Upload soil report</label>
            <input id="report-upload" type="file" accept=".pdf,image/*" onChange={handleReportUpload} />
            {reportFeedback && <p className="report-feedback">{reportFeedback}</p>}
          </div>

          <div className="input-block">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about soil health, crops, fertilizers, weather, or sustainable farming..."
              rows={2}
            />
            <button onClick={sendMessage} disabled={loading || !input.trim()}>
              Send
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
