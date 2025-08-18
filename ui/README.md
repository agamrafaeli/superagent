# Viberdy UI

A modern, responsive web interface for multi-browser automation and task execution. Built with React, TypeScript, and Tailwind CSS.

## ✨ Features

- **Multi-Browser Sessions**: Launch and manage multiple browser sessions simultaneously
- **Task Distribution**: Automatically split complex tasks across multiple browsers
- **Real-time Monitoring**: Watch browser sessions execute tasks in real-time via embedded iframes
- **Smart Results**: Get comprehensive analysis with beautifully formatted markdown responses
- **Modern UI**: Clean, professional interface with smooth animations and responsive design
- **Configurable Parameters**: Memory management, device type selection, and session control

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ 
- npm or yarn
- Backend server running on `localhost:8001` (see [Backend Setup](#backend-setup))

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd viberdy-ui

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:8001
```

### Backend Setup

This UI requires a compatible backend server that provides the following endpoints:

- `POST /start-browser` - Initialize browser sessions
- `POST /start-task` - Execute tasks across sessions

**Expected API Format:**

**Start Browser Response:**
```json
[
  {
    "subtask": "Research product pricing",
    "session_id": "abc123"
  },
  {
    "subtask": "Compare competitor features", 
    "session_id": "def456"
  }
]
```

**Start Task Request:**
```json
{
  "task": "Compare Windsurf vs GitHub Copilot pricing",
  "use_memory": true,
  "sessions": [
    {"subtask": "Research Windsurf pricing", "session_id": "abc123"},
    {"subtask": "Research GitHub Copilot pricing", "session_id": "def456"}
  ],
  "device_type": "desktop"
}
```

**Task Response:**
```json
{
  "final_answer": "## Comparison Results\n\n**Windsurf**: $20/month...\n\n**GitHub Copilot**: $10/month..."
}
```

## 🖥️ Usage

1. **Enter Your Task**: Type your task in the prompt input box
2. **Configure Parameters**: 
   - Toggle memory usage
   - Select device type (Desktop/Mobile)
3. **Submit**: Click the send button to start processing
4. **Monitor Progress**: Watch browser sessions execute subtasks in real-time
5. **View Results**: Get formatted analysis when tasks complete

### Example Tasks

- "Compare pricing between Windsurf and GitHub Copilot"
- "Research the refund policies of top 3 AI coding assistants"
- "Find the best React component libraries for 2024"

## 🏗️ Architecture

```
src/
├── components/
│   └── ui/
│       ├── ai-prompt-box.tsx    # Main prompt interface
│       └── demo.tsx             # Demo component
├── App.tsx                      # Main application
└── main.tsx                     # Entry point
```

### Key Components

- **PromptInputBox**: Main interface for task input and configuration
- **SessionIframes**: Real-time browser session monitoring
- **ResponseDisplay**: Formatted markdown result display
- **ErrorModal**: Error handling and user feedback

## 🎨 Styling

Built with:
- **Tailwind CSS**: Utility-first CSS framework
- **Framer Motion**: Smooth animations and transitions
- **Custom Components**: Reusable UI elements with consistent theming

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build

# Code Quality
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript checks
```

### Tech Stack

- **React 18**: Modern React with hooks
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first styling
- **Framer Motion**: Animation library

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Deploy to Netlify/Vercel

1. Build the project: `npm run build`
2. Deploy the `dist/` folder
3. Set environment variables in your deployment platform

### Docker Deployment

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 5173
CMD ["npm", "run", "preview"]
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development Setup

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Commit: `git commit -m 'Add amazing feature'`
5. Push: `git push origin feature/amazing-feature`
6. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Links

- [Documentation](docs/)
- [Issue Tracker](issues)
- [Changelog](CHANGELOG.md)

## 🙏 Acknowledgments

- Built with modern web technologies
- Inspired by browser automation needs
- Community feedback and contributions

---

**Note**: This project is under active development. APIs and features may change.