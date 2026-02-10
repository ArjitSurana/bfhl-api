const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const OFFICIAL_EMAIL = process.env.OFFICIAL_EMAIL || "your_rollno@chitkara.edu.in";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

/* ---------------- Utility Functions ---------------- */

function fibonacci(n) {
  if (typeof n !== 'number' || n <= 0) return [];
  let arr = [0, 1];
  for (let i = 2; i < n; i++) arr.push(arr[i - 1] + arr[i - 2]);
  return arr.slice(0, n);
}

function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i <= Math.sqrt(n); i++) if (n % i === 0) return false;
  return true;
}

function primeFilter(arr) {
  return arr.filter(isPrime);
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function hcf(arr) {
  return arr.reduce((a, b) => gcd(a, b));
}

function lcm(arr) {
  return arr.reduce((a, b) => (a * b) / gcd(a, b));
}

/* ---------------- AI Function ---------------- */

async function aiAnswer(question) {
  try {
    if (!GEMINI_API_KEY) throw new Error("GEMINI_API_KEY not set");

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;

    const response = await axios.post(url, {
      contents: [
        { parts: [{ text: question }] }
      ]
    });

    const candidates = response.data.candidates;
    if (!candidates || !candidates.length) throw new Error("No AI response");

    const text = candidates[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Invalid AI structure");

    // Enforce single-word output
    return text.trim().split(/\s+/)[0];

  } catch (err) {
    console.error("AI ERROR:", err.response?.data || err.message);
    return "Error";
  }
}

/* ---------------- Routes ---------------- */

// Health API
app.get('/health', (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL
  });
});

// Main API
app.post('/bfhl', async (req, res) => {
  try {
    const body = req.body;
    let data;

    if (body.fibonacci !== undefined) {
      if (typeof body.fibonacci !== 'number')
        return res.status(400).json({ is_success: false });
      data = fibonacci(body.fibonacci);

    } else if (body.prime !== undefined) {
      if (!Array.isArray(body.prime))
        return res.status(400).json({ is_success: false });
      data = primeFilter(body.prime);

    } else if (body.lcm !== undefined) {
      if (!Array.isArray(body.lcm))
        return res.status(400).json({ is_success: false });
      data = lcm(body.lcm);

    } else if (body.hcf !== undefined) {
      if (!Array.isArray(body.hcf))
        return res.status(400).json({ is_success: false });
      data = hcf(body.hcf);

    } else if (body.AI !== undefined) {
      if (typeof body.AI !== 'string')
        return res.status(400).json({ is_success: false });

      const aiResult = await aiAnswer(body.AI);

      return res.status(200).json({
        is_success: true,
        official_email: OFFICIAL_EMAIL,
        data: aiResult
      });

    } else {
      return res.status(400).json({
        is_success: false
      });
    }

    // Standard success response
    res.status(200).json({
      is_success: true,
      official_email: OFFICIAL_EMAIL,
      data: data
    });

  } catch (err) {
    console.error("SERVER ERROR:", err.message);
    res.status(500).json({
      is_success: false
    });
  }
});

/* ---------------- Server ---------------- */

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});