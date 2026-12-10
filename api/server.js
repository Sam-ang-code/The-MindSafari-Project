// server.js  — CommonJS, combined Mongo app + Transcriber backend
const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
const multer = require("multer");
const fs = require("fs");
const os = require("os");
const crypto = require("crypto");

// ---------------------- App setup ----------------------
const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(bodyParser.json({ limit: "10mb" })); // in case of large base64 drawings
app.use(cors({ origin: "*" }));

// Serve static files
// (adjust if your public folder differs)
app.use(express.static(path.join(__dirname, "../public")));

// ---------------------- MongoDB ----------------------
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("Missing MONGO_URI environment variable");
  process.exit(1);
}

mongoose
  .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("Connected to MongoDB Atlas"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// Schemas
const moodSchema = new mongoose.Schema({
  sessionID: String,
  username: String,
  mood: String,
  date: Date,
  description: String,
});

const journalSchema = new mongoose.Schema({
  sessionID: String,
  username: String,
  prompt: String,
  entry: String,
  date: Date,
  image: String,
});

const taskSchema = new mongoose.Schema({
  name: String,
  details: String,
  date: { type: Date, default: Date.now },
});

const announcementSchema = new mongoose.Schema({
  message: String,
  icon: { type: String, default: "images/homescreen/default_icon.png" },
  date: { type: Date, default: Date.now },
});

const questionResponseSchema = new mongoose.Schema({
  sessionID: String,
  username: String,
  question: String,
  answer: String,
  date: { type: Date, default: Date.now },
});

const answerSchema = new mongoose.Schema({
  sessionID: String,
  username: String,
  question: String,
  answer: String,
  date: { type: Date, default: Date.now },
});

const drawingSchema = new mongoose.Schema({
  sessionID: String,
  username: String,
  question: String,
  drawing: String,
  date: { type: Date, default: Date.now },
});

// Models (keep collection names where you had them)
const Mood = mongoose.model("Mood", moodSchema);
const Journal = mongoose.model("Journal", journalSchema);
const Task = mongoose.model("Task", taskSchema, "tasks");
const Announcement = mongoose.model("Announcement", announcementSchema);
const QuestionResponse = mongoose.model("QuestionResponse", questionResponseSchema, "questionResponses");
const Answer = mongoose.model("Answer", answerSchema);
const Drawing = mongoose.model("Drawing", drawingSchema);

// ---------------------- Existing Routes (unchanged) ----------------------

// TASKS
app.get("/tasks", async (req, res) => {
  try {
    const tasks = await Task.find({}).sort({ date: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    console.error("Error fetching tasks:", error);
    res.status(500).json({ message: "Error fetching tasks." });
  }
});

// MOOD
app.post("/mood", async (req, res) => {
  const { sessionID, username, mood, description } = req.body;
  const date = new Date().setHours(0, 0, 0, 0);
  try {
    const existingMood = await Mood.findOne({ sessionID, date });
    if (existingMood) {
      existingMood.mood = mood;
      existingMood.description = description;
      await existingMood.save();
      return res.status(200).json({ message: "Mood updated successfully." });
    }
    const newMood = new Mood({ sessionID, username, mood, description, date });
    await newMood.save();
    res.status(200).json({ message: "Mood saved successfully." });
  } catch (error) {
    console.error("Error saving mood:", error);
    res.status(500).json({ message: "Failed to save mood." });
  }
});

app.post("/moods", async (req, res) => {
  const { sessionID, year, month } = req.body;
  const startDate = new Date(year, month, 1);
  const endDate = new Date(year, month + 1, 0);
  try {
    const moods = await Mood.find({ sessionID, date: { $gte: startDate, $lte: endDate } });
    res.status(200).json(moods);
  } catch (error) {
    console.error("Error fetching moods:", error);
    res.status(500).json({ message: "Failed to fetch moods." });
  }
});

// JOURNAL
app.post("/journal", async (req, res) => {
  const { sessionID, username, prompt, entry, date, image } = req.body;
  try {
    const existingEntry = await Journal.findOne({ sessionID, date });
    if (existingEntry) {
      return res.status(301).json({ message: "Journal entry already exists." });
    }
    const newEntry = new Journal({ sessionID, username, prompt, entry, date, image });
    await newEntry.save();
    res.status(200).json({ message: "Journal entry saved successfully." });
  } catch (error) {
    console.error("Error saving journal entry:", error);
    res.status(500).json({ message: "Failed to save journal entry." });
  }
});

// GET entries for calendar
app.post("/monthlyEntries", async (req, res) => {
  const { sessionID, year, month } = req.body;
  const startDate = new Date(year, month, 1);
  const endDate = new Date(year, month + 1, 0);
  try {
    const entries = await Journal.find({ sessionID, date: { $gte: startDate, $lte: endDate } });
    res.status(200).json(entries);
  } catch (error) {
    console.error("Error fetching monthly entries:", error);
    res.status(500).json({ message: "Failed to fetch monthly entries." });
  }
});

// DAILY JOURNAL ENTRY
app.post("/dailyEntry/:year/:month/:day", async (req, res) => {
  const { sessionID } = req.body;
  const { year, month, day } = req.params;
  const start = new Date(Date.UTC(year, month, day, 0, 0, 0));
  const end = new Date(Date.UTC(year, month, day, 23, 59, 59));
  try {
    const entry = await Journal.findOne({ sessionID, date: { $gte: start, $lte: end } });
    res.status(200).json(entry);
  } catch (error) {
    console.error("Error fetching journal entry:", error);
    res.status(500).json({ message: "Failed to fetch journal entry." });
  }
});

// ANNOUNCEMENTS
app.get("/announcements", async (req, res) => {
  try {
    const announcements = await Announcement.find({}).sort({ date: -1 });
    res.status(200).json(announcements);
  } catch (error) {
    console.error("Error fetching announcements:", error);
    res.status(500).json({ message: "Failed to fetch announcements." });
  }
});

// CUSTOM QUESTION LOGIC
app.post("/submitAnswer", async (req, res) => {
  const { sessionID, username, question, answer, drawing } = req.body;
  try {
    if (answer) {
      await Answer.updateOne(
        { sessionID, question },
        { $set: { username, answer, date: new Date() } },
        { upsert: true }
      );
    }
    if (drawing) {
      await Drawing.updateOne(
        { sessionID, question },
        { $set: { username, drawing, date: new Date() } },
        { upsert: true }
      );
    }
    res.status(200).json({ message: "Saved successfully" });
  } catch (err) {
    console.error("Submit error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/getAnswers", async (req, res) => {
  const { sessionID } = req.body;
  try {
    const responses = await Answer.find({ sessionID });
    res.status(200).json(responses);
  } catch (err) {
    console.error("GetAnswers error:", err);
    res.status(500).json({ message: "Failed to fetch answers." });
  }
});

app.post("/getDrawings", async (req, res) => {
  const { sessionID } = req.body;
  try {
    const drawings = await Drawing.find({ sessionID });
    res.status(200).json(drawings);
  } catch (err) {
    console.error("GetDrawings error:", err);
    res.status(500).json({ message: "Failed to fetch drawings." });
  }
});

// ---------------------- Transcriber Backend (added) ----------------------

// Helpers for chunked uploads
const UP_ROOT = path.join(os.tmpdir(), "ms-chunks");
fs.mkdirSync(UP_ROOT, { recursive: true });

function newUploadId() {
  return crypto.randomBytes(12).toString("hex");
}
function uploadDir(id) {
  return path.join(UP_ROOT, id);
}
function chunkPath(id, idx) {
  return path.join(uploadDir(id), `${idx}.part`);
}
function assembledPath(id, filename = "audio.webm") {
  return path.join(uploadDir(id), `assembled-${filename}`);
}

function safeJSON(str) {
  try { return JSON.parse(str); } catch { return null; }
}

// OpenAI (ESM-only) loader for CommonJS
async function getOpenAI() {
  const mod = await import("openai");
  const OpenAI = mod.default || mod;
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY");
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

// Core processing: transcribe + analyze (students only; no adult/teacher assumptions)
async function processAudioWithOpenAI({
  filePath,
  students,
  classContext,
  dateStr,
  focusTerms
}) {
  const openai = await getOpenAI();

  // 1) Transcription (no speaker-role assumptions)
  const transcription = await openai.audio.transcriptions.create({
    model: "gpt-4o-mini-transcribe",
    file: fs.createReadStream(filePath),
    language: "en",
    temperature: 0,
    prompt: `Wellbeing check-in. Only use these exact student spellings if mentioned (accents/nicknames possible): ${students.join(", ")}. Focus terms: ${focusTerms || ""}.`
  });
  const transcript = transcription.text || "";

// 2) JSON analysis
const system = `
You are a primary-school wellbeing reporting assistant for Australia.
- DO NOT infer who is teacher/adult/parent; speakers are unspecified.
- ONLY map mentions to the supplied STUDENTS list (no extra names).
- Ground every claim in the transcript; if unsure, use "unclear".
- Tone: professional, factual, concise but *narratively detailed* (not dot points).
- Use AU English.
- Safety scan: if any sign of self-harm, harm to others, bullying, or distress, set safety.flag=true with a brief neutral reason.
- Include "concerns" for each student if there are mentions of academic struggles, skill gaps, reminders, or “note to self” type statements.
- Return ONLY valid JSON (no commentary or prose outside the JSON).
`.trim();

const user = `
CONTEXT:
- Class: ${classContext || "(unspecified)"}
- Date: ${dateStr || "(unspecified)"}
- Focus terms: ${focusTerms || "(none)"}

TRANSCRIPT:
${transcript}

STUDENTS (order must be preserved):
${students.join(", ")}

REQUIRED JSON (exact keys, same order as provided):
{
  "classReport": "8–12 sentences summarising class-wide patterns, tone, follow-ups, and general wellbeing overview.",
  "students": [
    {
      "studentName": "<exact from list>",
      "summary": {
        "mood": "descriptive paragraph (~2–3 sentences) detailing emotional state, behaviour, motivation, and general engagement.",
        "energy": "short phrase or sentence on observed energy levels.",
        "focus": "short paragraph describing attention and concentration patterns.",
        "overall_tone": "sentence summarising how the student presents overall."
      },
      "details": {
        "notes": "key descriptive points and observations (short paragraph).",
        "peer_interactions": { "quality": "positive / neutral / negative / unclear", "notes": "short explanation." },
        "concerns": "summarise any academic struggles, reminders, 'note to self' items, or areas needing extra attention (even if not wellbeing-related)."
      },
      "measurements": { "engagement_score": 0–100, "on_task_ratio": 0–100 },
      "safety": { "flag": true/false, "reason": null or "..." },
      "recommendations": [
        "clear action items or next steps, including any 'note to self', 'remember', or 'reminder' phrases mentioned"
      ]
    }
  ]
}
`.trim();

const completion = await openai.chat.completions.create({
  model: "gpt-4o-mini",
  temperature: 0.2,
  response_format: { type: "json_object" },
  messages: [
    { role: "system", content: system },
    { role: "user", content: user }
  ]
});

const raw = completion.choices?.[0]?.message?.content || "{}";
const parsed = safeJSON(raw) || {};

const classReport = typeof parsed.classReport === "string" && parsed.classReport.trim()
  ? parsed.classReport.trim()
  : "Overall summary is unclear from the recording.";

// Preserve input order of students
const mapped = students.map(name => {
  const found = Array.isArray(parsed.students)
    ? parsed.students.find(s => (s.studentName || "").trim().toLowerCase() === name.trim().toLowerCase())
    : null;

  const base = {
    meta: { date: dateStr || "", classContext, studentName: name },
    summary: { mood: "unclear", energy: "unclear", focus: "unclear", overall_tone: "unclear" },
    details: { notes: "unclear", peer_interactions: { quality: "unclear", notes: "unclear" }, concerns: "unclear" },
    measurements: { engagement_score: 0, on_task_ratio: 0 },
    safety: { flag: false, reason: null },
    recommendations: []
  };
  if (!found) return base;

  return {
    meta: { date: dateStr || "", classContext, studentName: name },
    summary: {
      mood: found?.summary?.mood ?? base.summary.mood,
      energy: found?.summary?.energy ?? base.summary.energy,
      focus: found?.summary?.focus ?? base.summary.focus,
      overall_tone: found?.summary?.overall_tone ?? base.summary.overall_tone
    },
    details: {
      notes: found?.details?.notes ?? base.details.notes,
      peer_interactions: {
        quality: found?.details?.peer_interactions?.quality ?? base.details.peer_interactions.quality,
        notes: found?.details?.peer_interactions?.notes ?? base.details.peer_interactions.notes
      },
      concerns: found?.details?.concerns ?? base.details.concerns
    },
    measurements: {
      engagement_score: Number(found?.measurements?.engagement_score ?? base.measurements.engagement_score),
      on_task_ratio: Number(found?.measurements?.on_task_ratio ?? base.measurements.on_task_ratio)
    },
    safety: {
      flag: Boolean(found?.safety?.flag ?? base.safety.flag),
      reason: found?.safety?.reason ?? base.safety.reason
    },
    recommendations: Array.isArray(found?.recommendations) ? found.recommendations : base.recommendations
  };
});

const docText = [
  "Daily Wellbeing Report",
  `Date: ${dateStr || new Date().toLocaleDateString()}`,
  `Class: ${classContext || "(not provided)"}`,
  "",
  "Class Summary:",
  classReport.trim(),
  "",
  ...mapped.flatMap(s => ([
    `Student: ${s.meta.studentName}`,
    `- Mood: ${s.summary.mood}`,
    `- Energy: ${s.summary.energy}`,
    `- Focus: ${s.summary.focus}`,
    `- Overall Tone: ${s.summary.overall_tone}`,
    `- Notes: ${s.details.notes}`,
    `- Peer Interactions: ${s.details.peer_interactions.quality} — ${s.details.peer_interactions.notes}`,
    `- Concerns: ${s.details.concerns}`,
    `- Engagement Score: ${s.measurements.engagement_score}`,
    `- On-task Ratio: ${s.measurements.on_task_ratio}`,
    `- Safety: ${s.safety.flag ? `YES${s.safety.reason ? ` (${s.safety.reason})` : ""}` : "no"}`,
    s.recommendations.length
      ? `- Recommendations: ${s.recommendations.join("; ")}`
      : `- Recommendations: (none)`,
    ""
  ]))
].join("\n");

return { transcript, classReport, studentsJson: mapped, docText };
}

// ---------- Resumable upload endpoints (chunked, idempotent) ----------

// 1) init
app.post("/api/upload/init", (req, res) => {
  const id = newUploadId();
  fs.mkdirSync(uploadDir(id), { recursive: true });
  // Recommend 5MB chunks
  res.json({ uploadId: id, chunkSize: 5 * 1024 * 1024 });
});

// 2) chunk
const chunkMulter = multer({ storage: multer.memoryStorage() });
app.post("/api/upload/chunk", chunkMulter.single("chunk"), async (req, res) => {
  try {
    const { uploadId, index, total, filename } = req.body || {};
    if (!uploadId || index === undefined || !total || !filename) {
      return res.status(400).json({ error: "Missing uploadId/index/total/filename" });
    }
    const idx = Number(index);
    const tot = Number(total);
    if (Number.isNaN(idx) || Number.isNaN(tot)) {
      return res.status(400).json({ error: "index/total must be numbers" });
    }
    if (!req.file || !req.file.buffer?.length) {
      return res.status(400).json({ error: "Missing chunk file" });
    }
    fs.mkdirSync(uploadDir(uploadId), { recursive: true });
    const dest = chunkPath(uploadId, idx);
    // idempotent write
    if (!fs.existsSync(dest) || fs.statSync(dest).size !== req.file.buffer.length) {
      fs.writeFileSync(dest, req.file.buffer);
    }
    res.json({ ok: true, received: req.file.buffer.length });
  } catch (e) {
    console.error("chunk error", e);
    res.status(500).json({ error: "Chunk save failed" });
  }
});

// 3) complete (assemble + analyze)
app.post("/api/upload/complete", express.json(), async (req, res) => {
  const { uploadId, filename, studentList, classContext, date, focusTerms } = req.body || {};
  if (!uploadId || !filename) {
    return res.status(400).json({ error: "Missing uploadId/filename" });
  }
  try {
    const dir = uploadDir(uploadId);
    if (!fs.existsSync(dir)) return res.status(400).json({ error: "Unknown uploadId" });

    const parts = fs.readdirSync(dir).filter(f => f.endsWith(".part")).sort((a, b) => {
      const ai = Number(a.replace(".part", "")); const bi = Number(b.replace(".part", ""));
      return ai - bi;
    });
    if (!parts.length) return res.status(400).json({ error: "No chunks found" });

    const outPath = assembledPath(uploadId, filename);
    const out = fs.createWriteStream(outPath);
    for (const p of parts) {
      const buf = fs.readFileSync(path.join(dir, p));
      out.write(buf);
    }
    out.end();
    await new Promise(r => out.on("close", r));

    const students = String(studentList || "").split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
    if (!students.length) return res.status(400).json({ error: "Please provide at least one student name" });

    const result = await processAudioWithOpenAI({
      filePath: outPath,
      students,
      classContext: String(classContext || "").trim(),
      dateStr: String(date || "").trim(),
      focusTerms: String(focusTerms || "").trim()
    });

    // cleanup best-effort
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}

    res.json(result);
  } catch (e) {
    console.error("complete error", e);
    res.status(500).json({ error: "Assemble/Process failed", detail: String(e?.message || e) });
  }
});

// ---------- Legacy single-form upload (/api/checkin) ----------
const upload = multer({ storage: multer.memoryStorage() });

app.post("/api/checkin", upload.single("audio"), async (req, res) => {
  try {
    const buf = req.file?.buffer;
    if (!buf?.length) return res.status(400).json({ error: "No audio uploaded under key 'audio'" });

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ms-direct-"));
    const tmpFile = path.join(tmpDir, "audio.webm");
    fs.writeFileSync(tmpFile, buf);

    const students = String(req.body.studentList || "").split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
    if (!students.length) return res.status(400).json({ error: "Please provide at least one student name" });

    const result = await processAudioWithOpenAI({
      filePath: tmpFile,
      students,
      classContext: String(req.body.classContext || "").trim(),
      dateStr: String(req.body.date || "").trim(),
      focusTerms: String(req.body.focusTerms || "").trim()
    });

    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Processing failed", detail: String(e?.message || e) });
  }
});

// ---------- Chat endpoint (/api/chat) ----------
app.post("/api/chat", async (req, res) => {
  try {
    const { prompt = "", currentText = "" } = req.body || {};
    if (!prompt || !currentText) {
      return res.status(400).json({ error: "Missing prompt or currentText" });
    }
    const openai = await getOpenAI();
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.3,
      messages: [
        { role: "system", content: "You are an assistant that helps teachers refine wellbeing reports. Be concise, professional, caring." },
        { role: "user", content: `CURRENT REPORT:\n${currentText}\n\nTEACHER REQUEST:\n${prompt}` }
      ]
    });
    const reply = completion.choices?.[0]?.message?.content || "No response.";
    return res.json({ reply });
  } catch (e) {
    return res.status(500).json({ error: "Chat failed", detail: String(e?.message || e) });
  }
});

// ---------------------- SPA fallback ----------------------
app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "../public", "index.html"));
});

// ---------------------- Start server ----------------------
app.listen(PORT, () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
