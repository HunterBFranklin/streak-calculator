// Hunter B. Franklin
// CS361-400, Spring 2026

// Streak Calculator Microservice, Big Pool (A9)

const express = require('express');
const app = express();
app.use(express.json());

let reqCount = 0;

// Log every incoming request and response status.
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const now = new Date();
    const ts  = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;
    reqCount++;
    console.log(`#${reqCount} [${ts}] [streak-calculator] ${req.method} ${req.url} → ${res.statusCode} (${Date.now() - start}ms)`);
  });
  next();
});

// Converts any timestamp to a YYYY-MM-DD string (UTC).
function toDateString(ts) {
  return new Date(ts).toISOString().slice(0, 10);
}

// Computes current_streak, longest_streak, and last_active from a list of events.
function calculateStreaks(events) {
  if (!events || events.length === 0) {
    return { current_streak: 0, longest_streak: 0, last_active: null };
  }

  // Deduplicate by day and sort ascending.
  const dates = [...new Set(events.map(e => toDateString(e.timestamp)))].sort();

  // Forward pass: find the longest consecutive run.
  let longest = 1;
  let runLen = 1;
  for (let i = 1; i < dates.length; i++) {
    const diffDays = Math.round((new Date(dates[i]) - new Date(dates[i - 1])) / 86400000);
    if (diffDays === 1) {
      runLen++;
      if (runLen > longest) longest = runLen;
    } else {
      runLen = 1;
    }
  }

  // Backward pass: count the current active streak from the most recent date.
  const today     = toDateString(new Date());
  const yesterday = toDateString(new Date(Date.now() - 86400000));
  const lastDate  = dates[dates.length - 1];

  let current;
  if (lastDate !== today && lastDate !== yesterday) {
    // Last activity was 2+ days ago — streak is broken.
    current = 0;
  } else {
    current = 1;
    for (let i = dates.length - 2; i >= 0; i--) {
      const diffDays = Math.round((new Date(dates[i + 1]) - new Date(dates[i])) / 86400000);
      if (diffDays === 1) current++;
      else break;
    }
  }

  return { current_streak: current, longest_streak: longest, last_active: lastDate };
}

// POST /streak:
// Body: { events: [{ timestamp: "<ISO 8601>" }, ...] }.
// Returns: { current_streak, longest_streak, last_active }.
app.post('/streak', (req, res) => {
  const { events } = req.body;

  if (!Array.isArray(events)) {
    return res.status(400).json({ message: 'events must be an array' });
  }

  for (const e of events) {
    if (!e.timestamp || isNaN(new Date(e.timestamp).getTime())) {
      return res.status(400).json({ message: `Invalid or missing timestamp in event: ${JSON.stringify(e)}` });
    }
  }

  return res.status(200).json(calculateStreaks(events));
});

// GET /health:
app.get('/health', (req, res) => res.json({ status: 'ok' }));

module.exports = { app, calculateStreaks };