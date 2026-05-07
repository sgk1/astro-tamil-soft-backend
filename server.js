const axios = require('axios');
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { getChart } = require('./services/astrologyService');
const { askAI } = require('./services/openaiService');

const app = express();

app.use(cors());
app.use(express.json());

const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 min
  max: 20 // max 20 requests per min
});

app.use(limiter);

// TEST ROUTE
app.get('/', (req, res) => {
  res.send("Server is working");
});

// Generate Chart
app.post('/api/astrology/generate-chart', async (req, res) => {
  try {
    const { dob, time, location } = req.body;
    const chart = await getChart(dob, time, location);
    res.json(chart);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Chart error" });
  }
});

// Ask AI
app.post('/api/chat/ask', async (req, res) => {
  try {
    const { question, chartData, lang } = req.body;

    if (!question || !chartData || !chartData.ascendant) {
      return res.status(400).json({ error: "Invalid input" });
    }

    const answer = await askAI(chartData, question, lang);
    res.json({ answer });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Chat error" });
  }
});


// ✅ ADD HERE — LEAD API
app.post('/api/lead', async (req, res) => {
  const { email } = req.body;

  try {
    await axios.post("https://script.google.com/macros/s/AKfycbyyT9sK_RmUdJOKr7otixAAMqSVwCGUN6HwZsonJi5bC6NBHEP4vIxunR3Ze16b5I2Lwg/exec", {
      type: "lead",
      email: email
    });

    res.json({ success: true });

  } catch (err) {
    console.error("Lead error:", err);
    res.status(500).json({ error: "Lead failed" });
  }
});


// ✅ ADD HERE — FEEDBACK API
app.post('/api/feedback', async (req, res) => {
  const { email, feedback } = req.body;

  try {
    await axios.post("https://script.google.com/macros/s/AKfycbyyT9sK_RmUdJOKr7otixAAMqSVwCGUN6HwZsonJi5bC6NBHEP4vIxunR3Ze16b5I2Lwg/exec", {
      type: "feedback",
      email: email,
      feedback: feedback
    });

    res.json({ success: true });

  } catch (err) {
    console.error("Feedback error:", err);
    res.status(500).json({ error: "Feedback failed" });
  }
});

app.post('/api/geocode', async (req, res) => {
  const { location } = req.body;

  try {
    const response = await axios.get(
      `https://api.opencagedata.com/geocode/v1/json?q=${location}&key=${process.env.OPENCAGE_KEY}`
    );

    if (!response.data.results.length) {
      return res.status(400).json({ error: "Invalid location" });
    }

    const { lat, lng } = response.data.results[0].geometry;

    res.json({ lat, lng });

  } catch (err) {
    console.error("Geocode error:", err.message);
    res.status(500).json({ error: "Geocode failed" });
  }
});


// 🚀 KEEP THIS LAST
app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});

//test route
app.get('/test-openai', async (req, res) => {
  const answer = await askAI(
    { ascendant: "Aries", moonSign: "Taurus" },
    "Will I get a good job?",
    "en"
  );
  res.json({ answer });
});