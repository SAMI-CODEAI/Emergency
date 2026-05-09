/**
 * Calls local Ollama API to analyze an ESP32 sensor message.
 * @param {string} message - Raw message from ESP32
 * @param {string} model   - Ollama model name (e.g. "gemma3:12b")
 * @returns {Promise<string>} AI interpretation text
 */
export async function analyzeWithOllama(message, model = "gemma3:12b") {
    const prompt = `You are an embedded IoT monitoring AI. Analyze this ESP32 sensor message in one concise sentence (max 20 words): "${message}"`;
    try {
        const res = await fetch("http://localhost:11434/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model, prompt, stream: false }),
            signal: AbortSignal.timeout(15000),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        return data.response?.trim() ?? "No response from Ollama.";
    } catch (e) {
        return null; // null = offline / error
    }
}

/**
 * Generates a batch AI summary of recent log entries.
 * @param {Array<{text: string}>} logs - Recent log entries
 * @param {string} model
 * @returns {Promise<string[]>} 2-3 insight strings
 */
export async function generateSummary(logs, model = "gemma3:12b") {
    const sample = logs
        .slice(-10)
        .map((l) => l.text)
        .join("\n");
    const prompt = `Analyze these recent ESP32 mesh sensor messages and give 3 short bullet-point insights (one per line, no bullets, max 15 words each):\n${sample}`;
    try {
        const res = await fetch("http://localhost:11434/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model, prompt, stream: false }),
            signal: AbortSignal.timeout(20000),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const lines = data.response
            ?.split("\n")
            .map((l) => l.trim())
            .filter((l) => l.length > 0)
            .slice(0, 3);
        return lines ?? [];
    } catch {
        return [];
    }
}

/**
 * Pings Ollama to check if it is running.
 * @returns {Promise<boolean>}
 */
export async function checkOllamaStatus() {
    try {
        const res = await fetch("http://localhost:11434/api/tags", {
            method: "GET",
            signal: AbortSignal.timeout(3000),
        });
        return res.ok;
    } catch {
        return false;
    }
}
