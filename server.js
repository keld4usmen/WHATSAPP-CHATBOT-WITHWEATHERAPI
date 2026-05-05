require('dotenv').config();
const express = require('express');
const twilio = require('twilio');
const OpenAI = require('openai');
const axios = require('axios');

const app = express();
const port = process.env.PORT || 3000;

// Twilio credentials
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const client = twilio(accountSid, authToken);

// OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.set('view engine', 'ejs');
app.use(express.static('public'));

// In-memory storage for conversations (use database in production)
const conversations = {};

// Weather API function
async function getWeather(city) {
  try {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`);
    const data = response.data;
    return `Current weather in ${data.name}: ${data.weather[0].description}, Temperature: ${data.main.temp}°C, Humidity: ${data.main.humidity}%`;
  } catch (error) {
    return 'Sorry, I could not fetch the weather information. Please check the city name.';
  }
}

// Wikipedia API function
async function getWikipediaInfo(query) {
  try {
    const response = await axios.get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`);
    const data = response.data;
    return data.extract || 'No information found on Wikipedia.';
  } catch (error) {
    return 'Sorry, I could not fetch information from Wikipedia.';
  }
}

// Send email function (placeholder)
function sendEmail(to, subject, body) {
  // Implement email sending logic here, e.g., using nodemailer
  return `Email sent to ${to} with subject: ${subject}`;
}

// AI Agent function
async function processMessage(message, sessionId) {
  if (!conversations[sessionId]) {
    conversations[sessionId] = [];
  }

  conversations[sessionId].push({ role: 'user', content: message });

  const tools = [
    {
      type: 'function',
      function: {
        name: 'get_weather',
        description: 'Get current weather information for a city',
        parameters: {
          type: 'object',
          properties: {
            city: { type: 'string', description: 'The city name' }
          },
          required: ['city']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'get_wikipedia_info',
        description: 'Get information from Wikipedia',
        parameters: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'The search query' }
          },
          required: ['query']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'send_email',
        description: 'Send an email',
        parameters: {
          type: 'object',
          properties: {
            to: { type: 'string', description: 'Recipient email' },
            subject: { type: 'string', description: 'Email subject' },
            body: { type: 'string', description: 'Email body' }
          },
          required: ['to', 'subject', 'body']
        }
      }
    }
  ];

  const systemMessage = `You are a personal assistant designed to help users manage tasks efficiently. You have access to tools for weather, Wikipedia, and sending emails. Respond clearly and professionally. Current time: ${new Date().toISOString()}`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemMessage },
        ...conversations[sessionId]
      ],
      tools: tools,
      tool_choice: 'auto'
    });

    const assistantMessage = response.choices[0].message;
    conversations[sessionId].push(assistantMessage);

    if (assistantMessage.tool_calls) {
      for (const toolCall of assistantMessage.tool_calls) {
        const { name, arguments: args } = toolCall.function;
        let result;
        if (name === 'get_weather') {
          const { city } = JSON.parse(args);
          result = await getWeather(city);
        } else if (name === 'get_wikipedia_info') {
          const { query } = JSON.parse(args);
          result = await getWikipediaInfo(query);
        } else if (name === 'send_email') {
          const { to, subject, body } = JSON.parse(args);
          result = sendEmail(to, subject, body);
        }

        conversations[sessionId].push({
          role: 'tool',
          tool_call_id: toolCall.id,
          content: result
        });
      }

      // Get final response
      const finalResponse = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: conversations[sessionId]
      });

      return finalResponse.choices[0].message.content;
    } else {
      return assistantMessage.content;
    }
  } catch (error) {
    console.error('Error processing message:', error);
    return 'Sorry, I encountered an error processing your message.';
  }
}

// WhatsApp webhook
app.post('/whatsapp', async (req, res) => {
  const twiml = new twilio.twiml.MessagingResponse();
  const incomingMsg = req.body.Body;
  const from = req.body.From;

  const sessionId = from;

  const reply = await processMessage(incomingMsg, sessionId);

  twiml.message(reply);

  res.writeHead(200, { 'Content-Type': 'text/xml' });
  res.end(twiml.toString());
});

// Web UI route
app.get('/', (req, res) => {
  res.render('index');
});

// Web chat endpoint
app.post('/chat', async (req, res) => {
  const { message, sessionId } = req.body;
  const reply = await processMessage(message, sessionId || 'web');
  res.json({ reply });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});