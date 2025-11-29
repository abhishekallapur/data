// routes/qualityCheck.js
const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/', async (req, res) => {
  const { preview } = req.body;

  if (!preview) return res.status(400).json({ error: 'Preview data is required.' });

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `
You are a dataset quality reviewer. Analyze the following dataset preview and rate its quality from 1 to 10.
Respond in JSON format like this:
{
  "score": 1-10,
  "reason": "reason for the score"
}

Preview:
${preview}
`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    // Extract JSON safely
    const match = response.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("Invalid Gemini response");

    const quality = JSON.parse(match[0]);
    return res.json(quality);
  } catch (error) {
    console.error('Gemini Error:', error.message);
    return res.status(500).json({ error: 'Gemini evaluation failed.' });
  }
});

module.exports = router;
