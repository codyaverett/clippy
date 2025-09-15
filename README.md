# Clippy AI Assistant

A nostalgic AI-powered assistant inspired by the classic Microsoft Office Clippy from Windows XP, built with modern web technologies and OpenAI's GPT.

## Features

- **AI-Powered Conversations**: Leverages OpenAI's GPT-3.5 for intelligent, context-aware responses
- **Classic Clippy Personality**: Friendly, eager-to-help character with nostalgic phrases
- **Interactive Animations**: Idle bouncing, blinking, eye tracking, and response animations
- **Draggable Interface**: Move Clippy anywhere on your screen
- **Smart Suggestions**: "It looks like you're trying to..." contextual hints
- **Modern Chat Interface**: Clean, responsive design with message history
- **Minimizable**: Hide Clippy when not needed

## Setup

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/clippy-ai-assistant.git
cd clippy-ai-assistant
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Add your OpenAI API key to `.env`:
```
OPENAI_API_KEY=your_actual_api_key_here
```

### Running the Application

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The application will be available at `http://localhost:3000`

## Usage

1. **Start Chatting**: Type your message in the chat interface and press Enter or click Send
2. **Move Clippy**: Click and drag Clippy to reposition on screen
3. **Wake Clippy**: Click on Clippy to get random helpful prompts
4. **Minimize**: Click the minimize button to hide Clippy
5. **Suggestions**: Clippy will occasionally suggest helpful actions based on your typing

## Interactive Features

- **Eye Tracking**: Clippy's eyes follow your mouse cursor
- **Idle Animations**: Random animations when inactive for 30 seconds
- **Blinking**: Periodic blinking for lifelike appearance
- **Tap Animation**: Classic "tap tap" when appearing or clicked
- **Typing Indicator**: Shows when Clippy is "thinking"

## Technology Stack

- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Backend**: Node.js, Express.js
- **AI**: OpenAI GPT-3.5-turbo API
- **Animations**: CSS keyframes and JavaScript state management

## API Endpoints

- `GET /api/health` - Check server status
- `POST /api/chat` - Send message to Clippy
  - Request body: `{ message: string, context: array }`
  - Response: `{ reply: string, usage: object }`

## Customization

### Modify Clippy's Personality

Edit the system prompt in `server.js`:
```javascript
const CLIPPY_SYSTEM_PROMPT = `Your custom personality here...`;
```

### Adjust Animation Timing

Modify animation durations in `style.css`:
```css
@keyframes idle-bounce {
    /* Adjust timing here */
}
```

### Change Color Scheme

Update the gradient and colors in `style.css`:
```css
body {
    background: /* your gradient */;
}
```

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (responsive design)

## Security

- API key stored securely in environment variables
- Server-side API calls only (no client-side exposure)
- Input sanitization for user messages
- Rate limiting recommended for production

## License

MIT

## Acknowledgments

- Inspired by Microsoft's original Clippy assistant
- Powered by OpenAI's GPT technology
- Built with love and nostalgia