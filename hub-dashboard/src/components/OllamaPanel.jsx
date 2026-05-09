import React from "react";

export default function OllamaPanel({
    model,
    summaries,
    anomalies,
    aiEnabled,
    onRefresh,
    onToggleAI,
    loading,
}) {
    return (
        <section className="panel ollama-panel">
            <div className="panel-title">
                🤖 Ollama AI Panel
                <span className="model-tag">{model}</span>
            </div>

            <div className="ollama-controls">
                <button className="ctrl-btn" onClick={onRefresh} disabled={!aiEnabled || loading}>
                    {loading ? "⏳ Analyzing…" : "🔄 Refresh AI Analysis"}
                </button>
                <button
                    className={`ctrl-btn ${aiEnabled ? "btn-active" : ""}`}
                    onClick={onToggleAI}
                >
                    {aiEnabled ? "Disable AI" : "Enable AI"}
                </button>
            </div>

            {!aiEnabled && (
                <p className="ollama-off-notice">AI processing is disabled.</p>
            )}

            {aiEnabled && (
                <>
                    <div className="ollama-section-label">System Insights</div>
                    <div className="ollama-insights">
                        {summaries.length === 0 ? (
                            <div className="placeholder">No summaries yet. Click Refresh.</div>
                        ) : (
                            summaries.map((s, i) => (
                                <div key={i} className="insight-item">• {s}</div>
                            ))
                        )}
                    </div>

                    {anomalies.length > 0 && (
                        <>
                            <div className="ollama-section-label">Detected Anomalies</div>
                            <div className="ollama-insights anomaly-list">
                                {anomalies.map((a, i) => (
                                    <div key={i} className="insight-item anomaly">⚠ {a}</div>
                                ))}
                            </div>
                        </>
                    )}
                </>
            )}
        </section>
    );
}
