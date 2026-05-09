import React from "react";

function Card({ label, value, unit, icon }) {
    return (
        <div className="sensor-card">
            <div className="card-icon">{icon}</div>
            <div className="card-value">
                {value !== null && value !== undefined ? (
                    <>
                        <span className="card-number">{value}</span>
                        {unit && <span className="card-unit">{unit}</span>}
                    </>
                ) : (
                    <span className="placeholder">—</span>
                )}
            </div>
            <div className="card-label">{label}</div>
        </div>
    );
}

export default function SensorCards({ temperature, humidity, rawText, aiEnabled, ollamaOnline }) {
    const aiStatus = !aiEnabled
        ? "Disabled"
        : ollamaOnline
            ? "Processing"
            : "Offline";

    return (
        <section className="panel sensor-cards-panel">
            <div className="panel-title">📊 Sensor Overview</div>
            <div className="cards-grid">
                <Card label="Temperature" value={temperature} unit="°C" icon="🌡️" />
                <Card label="Humidity" value={humidity} unit="%" icon="💧" />
                <Card label="Raw Sensor" value={rawText ? rawText.slice(0, 20) : null} icon="📟" />
                <Card
                    label="AI Status"
                    value={aiStatus}
                    icon="🧠"
                />
            </div>
        </section>
    );
}
