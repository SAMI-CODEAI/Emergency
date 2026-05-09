import React, { useEffect, useRef, useState } from "react";

function logClass(text) {
    const up = (text || "").toUpperCase();
    if (up.includes("FALL")) return "log-fall";
    if (up.includes("SPIKE") || up.includes("ISSUE")) return "log-spike";
    return "";
}

export default function EventLog({ logs, autoScroll, onToggleAutoScroll, aiEnabled }) {
    const bottomRef = useRef(null);
    const [selected, setSelected] = useState(null);

    useEffect(() => {
        if (autoScroll && bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [logs, autoScroll]);

    return (
        <section className="panel log-panel">
            <div className="panel-title">
                🖥️ Event Log
                <button
                    className={`ctrl-btn small ${autoScroll ? "btn-active" : ""}`}
                    onClick={onToggleAutoScroll}
                    style={{ marginLeft: 8 }}
                >
                    {autoScroll ? "Auto-scroll ON" : "Auto-scroll OFF"}
                </button>
            </div>
            <div className="log-container">
                {logs.length === 0 && (
                    <div className="log-entry placeholder">[Waiting for messages…]</div>
                )}
                {logs.map((entry, i) => (
                    <div
                        key={entry.id ?? i}
                        className={`log-entry ${logClass(entry.text)} ${selected === i ? "log-selected" : ""}`}
                        onClick={() => setSelected(selected === i ? null : i)}
                    >
                        <span className="log-ts">[{entry.ts}]</span>{" "}
                        <span className="log-prefix">RX:</span>{" "}
                        <span className="log-text">{entry.text}</span>
                        {aiEnabled && selected === i && entry.ai && (
                            <div className="log-ai">🤖 {entry.ai}</div>
                        )}
                    </div>
                ))}
                <div ref={bottomRef} />
            </div>
        </section>
    );
}
