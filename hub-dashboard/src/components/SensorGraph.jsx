import React from "react";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

function MiniChart({ data, dataKey, label, domain }) {
    return (
        <div className="mini-chart">
            <div className="chart-label">{label}</div>
            <ResponsiveContainer width="100%" height={140}>
                <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                    <XAxis
                        dataKey="time"
                        tick={{ fontSize: 10, fill: "#888" }}
                        interval="preserveStartEnd"
                        tickLine={false}
                    />
                    <YAxis
                        tick={{ fontSize: 10, fill: "#888" }}
                        domain={domain || ["auto", "auto"]}
                        tickLine={false}
                        axisLine={false}
                        width={28}
                    />
                    <Tooltip
                        contentStyle={{ fontSize: 11, border: "1px solid #ddd", borderRadius: 0 }}
                    />
                    <Line
                        type="monotone"
                        dataKey={dataKey}
                        stroke="#222"
                        strokeWidth={1.5}
                        dot={false}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

export default function SensorGraph({ history }) {
    return (
        <section className="panel graph-panel">
            <div className="panel-title">📈 Real-Time Graphs</div>
            <div className="charts-row">
                <MiniChart
                    data={history}
                    dataKey="temp"
                    label="Temperature (°C)"
                    domain={[0, 50]}
                />
                <MiniChart
                    data={history}
                    dataKey="hum"
                    label="Humidity (%)"
                    domain={[0, 100]}
                />
            </div>
        </section>
    );
}
