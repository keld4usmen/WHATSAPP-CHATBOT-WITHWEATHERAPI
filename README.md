# WhatsApp Weather Chatbot

A production-ready WhatsApp chatbot with weather API integration, built with Node.js, Express, Twilio, and OpenAI.

## Features

- 🤖 AI-powered conversations using OpenAI GPT-4
- 🌤️ Real-time weather information via OpenWeatherMap API
- 📚 Wikipedia knowledge base integration
- 📧 Email sending capabilities
- 💬 WhatsApp integration via Twilio
- 🌐 Responsive web interface for testing
- 💾 Conversation memory for context

## Prerequisites

- Node.js (v16 or higher)
- Twilio account with WhatsApp enabled
- OpenAI API key
- OpenWeatherMap API key

## Installation

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory and add your API keys:
   ```
   TWILIO_ACCOUNT_SID=your_twilio_account_sid
   TWILIO_AUTH_TOKEN=your_twilio_auth_token
   OPENAI_API_KEY=your_openai_api_key
   OPENWEATHER_API_KEY=your_openweather_api_key
   PORT=3000
   ```

## Setup

### Twilio WhatsApp Setup

1. Sign up for a Twilio account
2. Enable WhatsApp in your Twilio console
3. Get your Account SID and Auth Token
4. Set up a webhook URL pointing to `https://yourdomain.com/whatsapp`

### OpenAI Setup

1. Sign up at [OpenAI](https://platform.openai.com/)
2. Generate an API key
3. Add it to your `.env` file

### OpenWeatherMap Setup

1. Sign up at [OpenWeatherMap](https://openweathermap.org/api)
2. Get your API key
3. Add it to your `.env` file

## Usage

### Running the Application

```bash
npm start
```

For development with auto-restart:
```bash
npm run dev
```

### Web Interface

Visit `http://localhost:3000` to test the chatbot via web interface.

### WhatsApp Integration

Users can message your Twilio WhatsApp number to interact with the bot.

## API Endpoints

- `POST /whatsapp` - Twilio webhook for WhatsApp messages
- `GET /` - Web chat interface
- `POST /chat` - Web chat API

## Tools Available

The AI assistant has access to the following tools:

1. **Weather API**: Get current weather for any city
2. **Wikipedia**: Search for information on Wikipedia
3. **Send Email**: Send formatted emails (requires additional setup)

## Deployment

This application can be deployed to any Node.js hosting service like Heroku, DigitalOcean, or AWS.

Make sure to:
- Set environment variables in your hosting platform
- Update webhook URLs in Twilio
- Ensure HTTPS for production (required by WhatsApp)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues or questions, please open an issue on GitHub or contact the maintainer.