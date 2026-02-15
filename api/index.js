const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const BASEURL = process.env.BASE_URL;

app.use(cors({
  origin: [
    BASEURL,
    'http://localhost:8080'
  ],
  credentials: true
}));

app.use(express.json());

app.post('/api/analyze-text', async (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'Text is required.' });
  }

  const prompt = `
You are an expert bias detection system. For the following input, analyze it for bias and ethical issues.

Return ONLY a pure JSON object with this exact structure:
{
  "severity": "low|medium|high",
  "overallAssessment": "A brief and readable summary of your analysis.",
  "issues": [
    {
      "sentence": "Original sentence.",
      "bias": "Type of bias (e.g., socioeconomic, gender, age, etc.)",
      "issue": "Brief description of the issue.",
      "solution": "A more inclusive or neutral version of the sentence."
    }
  ]
}

Text to analyze: "${text}"

Do not include markdown, backticks, or any explanation — only return valid JSON.
`;

  try {
    const groqResponse = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
          max_tokens: 2048
        })
      }
    );

    if (!groqResponse.ok) {
      const errorData = await groqResponse.json();
      console.error('Groq API Error:', errorData);
      return res.status(groqResponse.status).json({
        error: `Groq API responded with an error: ${groqResponse.statusText}`
      });
    }

    const data = await groqResponse.json();
    let aiResult = data.choices?.[0]?.message?.content || '';

    aiResult = aiResult.replace(/^```json/, '').replace(/```$/, '').trim();

    const parsed = JSON.parse(aiResult);
    res.json(parsed);

  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Failed to analyze text.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});