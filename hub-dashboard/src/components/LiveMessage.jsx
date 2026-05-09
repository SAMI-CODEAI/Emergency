import React from "react";

function getMessageStyle(text) {
    if (!text) return {};
    const up = text.toUpperCase();
    if (up.includes("FALL")) return { backgroundColor: "#ffd6d6", borderColor: "#e00", color: "#900" };
    if (up.includes("SPIKE") || up.includes("ISSUE")) return { backgroundColor: "#fff8cc", borderColor: "#c90", color: "#654700" };
    return { backgroundColor: "#fff", borderColor: "#ccc", color: "#222" };
}

export default function LiveMessage({ message, aiInterpretation, aiEnabled }) {
    const style = getMessageStyle(message);
    return (
        <section className="panel live-message-panel">
            <div className="panel-title">📡 Live Message</div>
            <div className="live-message-box" style={style}>
                {message || <span className="placeholder">Waiting for ESP32 data…</span>}
            </div>
            {aiEnabled && (
                <div className="ai-interpretation">
                    <span className="ai-label">🤖 AI:</span>{" "}
                    {aiInterpretation
                        ? aiInterpretation
                        : <span className="placeholder">Analyzing…</span>}
                </div>
            )}
        </section>
    );
}
