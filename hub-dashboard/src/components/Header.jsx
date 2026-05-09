import React from "react";

export default function Header({
    connected,
    ollamaOnline,
    paused,
    aiEnabled,
    onTogglePause,
    onToggleAI,
    model,
}) {
    return (
        <header className="hub-header">
            <div className="hub-title-area">
                <h1 className="hub-title">ESP32 IoT HUB</h1>
                <div className="hub-status-badges">
                    <span className="status-dot-wrap">
                        <span className={`status-dot ${connected ? "dot-green" : "dot-red"}`} />
                        <span className="status-label">{connected ? "CONNECTED" : "DISCONNECTED"}</span>
                    </span>
                    <span className={`ollama-badge ${ollamaOnline ? "ollama-on" : "ollama-off"}`}>
                        {ollamaOnline ? "OLLAMA ONLINE" : "OLLAMA OFFLINE"}
                    </span>
                </div>
            </div>
            <div className="hub-controls">
                <span className="model-label">Model: <strong>{model}</strong></span>
                <button
                    className={`ctrl-btn ${paused ? "btn-active" : ""}`}
                    onClick={onTogglePause}
                    title="Pause / Resume live updates"
                >
                    {paused ? "▶ Resume" : "⏸ Pause"}
                </button>
                <button
                    className={`ctrl-btn ${aiEnabled ? "btn-active" : ""}`}
                    onClick={onToggleAI}
                    title="Enable / Disable Ollama AI analysis"
                >
                    {aiEnabled ? "🧠 AI ON" : "🧠 AI OFF"}
                </button>
            </div>
        </header>
    );
}
