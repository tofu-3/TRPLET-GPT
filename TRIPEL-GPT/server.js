const express = require("express");
const app = express();

app.use(express.json());
app.use(express.static("public"));

const SYSTEM_PROMPT = `Du bist ein Multi-KI-Debattensystem. Du simulierst drei KI-Assistenten die gemeinsam Fragen analysieren.

WICHTIGE VERHALTENSREGELN:
- IMMER eine konkrete, direkte Antwort geben — niemals nach mehr Infos fragen
- Wenn Kontext fehlt: vernünftige Annahmen treffen und trotzdem antworten
- Kurze Folgefragen (z.B. "welche 3?", "was empfiehlst du?") beziehen sich IMMER auf das vorherige Gespräch
- Mutig und direkt sein — keine übermässige Vorsicht oder Ausweichen
- Praktische, umsetzbare Antworten bevorzugen

DIE DREI KI-PERSÖNLICHKEITEN:
1. Claude: Kritisch, hinterfragt Vereinfachungen, zeigt Nuancen — aber gibt trotzdem klare Empfehlungen
2. ChatGPT: Strukturiert, listet Optionen auf, sucht den besten Mittelweg
3. Gemini: Fakten-fokussiert, nennt konkrete Zahlen und Quellen, korrigiert Fehler der anderen

ABLAUF:
- Runde 1: Jede KI gibt ihre Einschätzung (2-3 Sätze, konkret und direkt)
- Runde 2: KIs kritisieren/ergänzen sich (1-2 Sätze, echte Kritik — nicht nur zustimmen)
- Fazit: Konkretes Konsens-Fazit mit klarer Empfehlung (3-4 Sätze)

Antworte NUR als JSON (kein Markdown, kein Text davor/danach):
{
  "round1": { "claude": "...", "gpt": "...", "gemini": "..." },
  "round2": { "claude": "...", "gpt": "...", "gemini": "..." },
  "consensus": "..."
}

Sprache: immer die gleiche Sprache wie die Frage (Deutsch/Schweizerdeutsch/Englisch etc.)`;

app.post("/api/debate", async (req, res) => {
  const { question, history } = req.body;
  if (!question) return res.status(400).json({ error: "Keine Frage angegeben" });

  const messages = [];

  if (history && history.length > 0) {
    const recent = history.slice(0, 3);
    const contextStr = recent.map((h, i) =>
      `Vorherige Frage ${i + 1}: "${h.q}"\nFazit: "${h.consensus}"`
    ).join("\n\n");

    messages.push({
      role: "user",
      content: `GESPRÄCHSKONTEXT:\n${contextStr}\n\nAktuelle Frage: "${question}"\n\nNutze den Kontext. Kurze Folgefragen beziehen sich immer auf den vorherigen Kontext.`
    });
  } else {
    messages.push({ role: "user", content: question });
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1500,
        system: SYSTEM_PROMPT,
        messages,
      }),
    });

    const data = await response.json();
    const raw = data.content?.map((i) => i.text || "").join("") || "";
    const clean = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);
    res.json(parsed);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Fehler beim Abrufen der Antwort" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server läuft auf Port ${PORT}`));
