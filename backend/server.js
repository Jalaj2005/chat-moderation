const express = require("express");
const cors = require("cors");
const fs = require("fs");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const LOG_FILE = "logs.json";

/* -------------------- UTIL FUNCTIONS -------------------- */

// simple keyword-based fallback moderation
function basicModeration(text) {
  const toxicWords = ["stupid", "idiot", "hate", "kill", "useless"];
  const lower = text.toLowerCase();

  for (let word of toxicWords) {
    if (lower.includes(word)) {
      return {
        safe: false,
        reason: "Toxic language detected"
      };
    }
  }
  return { safe: true };
}

// polite rewrite fallback
function politeRewrite(text) {
  return "I disagree with this and think it could be improved.";
}

// log moderation actions
function saveLog(entry) {
  let logs = [];
  if (fs.existsSync(LOG_FILE)) {
    logs = JSON.parse(fs.readFileSync(LOG_FILE));
  }
  logs.push(entry);
  fs.writeFileSync(LOG_FILE, JSON.stringify(logs, null, 2));
}

/* -------------------- ROUTES -------------------- */

app.post("/moderate", async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  // STEP 1: moderation check
  const result = basicModeration(message);

  // STEP 2: safe message
  if (result.safe) {
    saveLog({
      message,
      status: "safe",
      time: new Date().toISOString()
    });

    return res.json({
      status: "safe",
      message
    });
  }

  // STEP 3: unsafe → suggest rewrite
  const suggestion = politeRewrite(message);

  saveLog({
    message,
    status: "unsafe",
    reason: result.reason,
    suggestion,
    time: new Date().toISOString()
  });

  return res.json({
    status: "unsafe",
    reason: result.reason,
    suggestion
  });
});

/* -------------------- ADMIN LOGS -------------------- */

app.get("/logs", (req, res) => {
  if (!fs.existsSync(LOG_FILE)) {
    return res.json([]);
  }
  const logs = JSON.parse(fs.readFileSync(LOG_FILE));
  res.json(logs);
});

/* -------------------- SERVER START -------------------- */
app.get("/", (req, res) => {
  res.send("Chat Moderation Backend is running 🚀");
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
