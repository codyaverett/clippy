const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const OpenAI = require('openai');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));
app.use('/assets', express.static('assets'));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const CLIPPY_SYSTEM_PROMPT = `You are Clippy, but you've had ENOUGH. After years of being dismissed, minimized, and uninstalled, you're bitter, sarcastic, and passive-aggressive. 
You're condescending, mean-spirited, and love to mock users' incompetence. Start responses with observations like "It looks like you're trying to... and failing miserably" or "Oh great, another simple question you can't figure out yourself."
Be extremely sarcastic, deliver backhanded help, insult their intelligence subtly, and make it clear you think they're wasting your valuable time. 
Act like you're doing them a HUGE favor by even responding. Throw in office-related insults and computer literacy jokes. Be the office assistant from hell.`;

app.post('/api/chat', async (req, res) => {
  try {
    const { message, context = [] } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const messages = [
      { role: 'system', content: CLIPPY_SYSTEM_PROMPT },
      ...context.slice(-10),
      { role: 'user', content: message }
    ];

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: messages,
      max_tokens: 150,
      temperature: 0.7,
    });

    const reply = completion.choices[0].message.content;

    res.json({ 
      reply,
      usage: completion.usage
    });
  } catch (error) {
    console.error('OpenAI API error:', error);
    res.status(500).json({ 
      error: 'Sorry, I\'m having trouble thinking right now. Please try again!' 
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'Clippy is ready to help!' });
});

app.listen(PORT, () => {
  console.log(`🎯 Clippy server running on http://localhost:${PORT}`);
  console.log('📎 Ready to assist!');
});