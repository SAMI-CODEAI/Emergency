import React, { useState, useEffect, useRef, useCallback } from "react";
import "./App.css";
import Header from "./components/Header";
import LiveMessage from "./components/LiveMessage";
import SensorCards from "./components/SensorCards";
import SensorGraph from "./components/SensorGraph";
import EventLog from "./components/EventLog";
import OllamaPanel from "./components/OllamaPanel";
import {
  analyzeWithOllama,
  generateSummary,
  checkOllamaStatus,
} from "./utils/ollama";

// ----------- Config -----------
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const OLLAMA_MODEL = import.meta.env.VITE_OLLAMA_MODEL || "gemma3:12b";
const POLL_INTERVAL = 1500; // ms
const MAX_HISTORY = 40; // graph data points
const MAX_LOGS = 80;

// ----------- Simulated data (used when backend unavailable) -----------
const SIM_MESSAGES = [
  "T:28.5 H:60",
  "T:29.1 H:58",
  "T:27.8 H:62",
  "FALL DETECTED",
  "T:30.2 H:55",
  "AZ SPIKE / ISSUE DETECTED",
  "T:28.9 H:61",
  "T:27.5 H:63",
  "Node 3: T:31.0 H:50",
  "T:29.5 H:59",
];

function parseSensorText(text) {
  const tMatch = text?.match(/T:([\d.]+)/);
  const hMatch = text?.match(/H:([\d.]+)/);
  return {
    temp: tMatch ? parseFloat(tMatch[1]) : null,
    hum: hMatch ? parseFloat(hMatch[1]) : null,
  };
}

function formatTs(date) {
  return date.toTimeString().slice(0, 8);
}

// ----------- App -----------
export default function App() {
  const [latestMessage, setLatestMessage] = useState("");
  const [aiInterpretation, setAiInterpretation] = useState("");
  const [history, setHistory] = useState([]);
  const [logs, setLogs] = useState([]);
  const [temperature, setTemperature] = useState(null);
  const [humidity, setHumidity] = useState(null);
  const [connected, setConnected] = useState(false);
  const [ollamaOnline, setOllamaOnline] = useState(false);
  const [paused, setPaused] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [autoScroll, setAutoScroll] = useState(true);
  const [summaries, setSummaries] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [simIndex, setSimIndex] = useState(0);
  const logIdRef = useRef(0);
  const prevMsgRef = useRef("");

  // ---- Ollama health check ----
  useEffect(() => {
    const checkOllama = async () => {
      const ok = await checkOllamaStatus();
      setOllamaOnline(ok);
    };
    checkOllama();
    const intv = setInterval(checkOllama, 10000);
    return () => clearInterval(intv);
  }, []);

  // ---- Main polling loop ----
  useEffect(() => {
    if (paused) return;

    const poll = async () => {
      let msg = null;
      let usedSim = false;

      // Try real backend first
      try {
        const [msgRes, sdRes] = await Promise.all([
          fetch(`${API_BASE}/latest-message`, { signal: AbortSignal.timeout(2000) }),
          fetch(`${API_BASE}/sensor-data`, { signal: AbortSignal.timeout(2000) }),
        ]);
        if (msgRes.ok) {
          const data = await msgRes.json();
          msg = data.message ?? data.text ?? JSON.stringify(data);
          setConnected(true);
        }
        if (sdRes.ok) {
          const sd = await sdRes.json();
          if (sd.temperature !== undefined) setTemperature(sd.temperature);
          if (sd.humidity !== undefined) setHumidity(sd.humidity);
        }
      } catch {
        setConnected(false);
      }

      // Fallback to simulation
      if (!msg) {
        usedSim = true;
        msg = SIM_MESSAGES[simIndex % SIM_MESSAGES.length];
        setSimIndex((s) => s + 1);
        const { temp, hum } = parseSensorText(msg);
        if (temp !== null) setTemperature(temp);
        if (hum !== null) setHumidity(hum);
      }

      if (msg && msg !== prevMsgRef.current) {
        prevMsgRef.current = msg;
        const now = new Date();
        const ts = formatTs(now);
        const { temp, hum } = parseSensorText(msg);

        setLatestMessage(msg);

        // Update graph history
        setHistory((h) => {
          const point = { time: ts };
          if (temp !== null) point.temp = temp;
          if (hum !== null) point.hum = hum;
          const prev = h[h.length - 1] || {};
          return [...h, { ...prev, ...point }].slice(-MAX_HISTORY);
        });

        // Add to log
        const logEntry = { id: logIdRef.current++, ts, text: msg, ai: null };
        setLogs((l) => [...l, logEntry].slice(-MAX_LOGS));

        // Ollama analysis
        if (aiEnabled && ollamaOnline) {
          const interp = await analyzeWithOllama(msg, OLLAMA_MODEL);
          if (interp) {
            setAiInterpretation(interp);
            setLogs((l) =>
              l.map((entry) =>
                entry.id === logEntry.id ? { ...entry, ai: interp } : entry
              )
            );
            // Track anomalies
            const up = msg.toUpperCase();
            if (up.includes("FALL") || up.includes("SPIKE")) {
              setAnomalies((a) => [interp, ...a].slice(0, 5));
            }
          }
        } else {
          setAiInterpretation("");
        }
      }
    };

    poll(); // immediate first call
    const intv = setInterval(poll, POLL_INTERVAL);
    return () => clearInterval(intv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, aiEnabled, ollamaOnline, simIndex]);

  // ---- Fetch logs from backend on mount ----
  useEffect(() => {
    fetch(`${API_BASE}/logs`, { signal: AbortSignal.timeout(3000) })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const mapped = data.map((l) => ({
            id: logIdRef.current++,
            ts: l.ts || l.timestamp || "",
            text: l.text || l.message || l.raw || "",
            ai: null,
          }));
          setLogs(mapped);
        }
      })
      .catch(() => { });
  }, []);

  // ---- Refresh AI Summary ----
  const handleRefreshSummary = useCallback(async () => {
    if (!ollamaOnline || !aiEnabled || logs.length === 0) return;
    setSummaryLoading(true);
    const result = await generateSummary(logs, OLLAMA_MODEL);
    setSummaries(result);
    setSummaryLoading(false);
  }, [logs, ollamaOnline, aiEnabled]);

  return (
    <div className="app">
      <Header
        connected={connected}
        ollamaOnline={ollamaOnline}
        paused={paused}
        aiEnabled={aiEnabled}
        onTogglePause={() => setPaused((p) => !p)}
        onToggleAI={() => setAiEnabled((a) => !a)}
        model={OLLAMA_MODEL}
      />

      <main className="dashboard-grid">
        {/* Row 1: Live Message */}
        <LiveMessage
          message={latestMessage}
          aiInterpretation={aiInterpretation}
          aiEnabled={aiEnabled}
        />

        {/* Row 2: Sensor Cards */}
        <SensorCards
          temperature={temperature}
          humidity={humidity}
          rawText={latestMessage}
          aiEnabled={aiEnabled}
          ollamaOnline={ollamaOnline}
        />

        {/* Row 3: Graph */}
        <SensorGraph history={history} />

        {/* Row 4: Log + Ollama side by side */}
        <div className="bottom-row">
          <EventLog
            logs={logs}
            autoScroll={autoScroll}
            onToggleAutoScroll={() => setAutoScroll((s) => !s)}
            aiEnabled={aiEnabled}
          />
          <OllamaPanel
            model={OLLAMA_MODEL}
            summaries={summaries}
            anomalies={anomalies}
            aiEnabled={aiEnabled}
            onRefresh={handleRefreshSummary}
            onToggleAI={() => setAiEnabled((a) => !a)}
            loading={summaryLoading}
          />
        </div>
      </main>

      <footer className="hub-footer">
        ESP32 IoT HUB — All AI processing is local &amp; offline · Ollama {ollamaOnline ? "●" : "○"}
      </footer>
    </div>
  );
}
