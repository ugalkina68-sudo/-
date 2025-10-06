const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Ваш API-ключ от Google AI Studio будет храниться здесь безопасно
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/v1/chat/completions', async (req, res) => {
  try {
    const { messages, model = "gemini-pro" } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages format" });
    }

    // Преобразуем формат OpenAI в формат Gemini
    const lastMessage = messages[messages.length - 1];
    const prompt = lastMessage.content;

    const geminiModel = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Преобразуем ответ обратно в формат OpenAI
    const openAIResponse = {
      id: "chatcmpl-" + Date.now(),
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model: model,
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content: text
          },
          finish_reason: "stop"
        }
      ],
      usage: {
        prompt_tokens: 0,
        completion_tokens: 0,
        total_tokens: 0
      }
    };

    res.json(openAIResponse);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

app.listen(port, () => {
  console.log(`Gemini proxy server running on port ${port}`);
});
