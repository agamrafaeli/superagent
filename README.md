# SuperAgent 🤖

> A powerful multi-agent system that combines browser automation with intelligent task orchestration

SuperAgent is an advanced AI system that can split complex tasks into subtasks and execute them using either memory-enabled agents or direct browser automation. It features a modern React frontend and a robust Python backend with support for multiple LLM providers.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python 3.8+](https://img.shields.io/badge/python-3.8+-blue.svg)](https://www.python.org/downloads/)
[![Node.js 16+](https://img.shields.io/badge/node-16+-green.svg)](https://nodejs.org/)

## 📸 Screenshot

![SuperAgent Interface](screenshot.png)

*SuperAgent's modern interface featuring AI model integration, task orchestration, and real-time browser automation*

## ✨ Features

- **🧠 Intelligent Task Decomposition**: Automatically breaks down complex tasks into manageable subtasks
- **🔄 Multi-Agent Coordination**: Distributes subtasks across multiple specialized agents
- **💾 Memory Modes**: Choose between memory-enabled agents (Letta) or stateless browser automation
- **🌐 Browser Automation**: Powered by browser-use for real web interactions
- **⚡ Concurrent Execution**: Parallel processing with configurable concurrency limits
- **🎨 Modern UI**: React-based interface with real-time monitoring
- **🔧 Flexible Configuration**: Environment-based configuration for easy deployment
- **🐳 Docker Support**: Easy deployment with Docker and docker-compose
- **🔌 Multiple LLM Support**: OpenAI, Anthropic Claude, Google Gemini, and more

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   React UI      │───▶│   SuperAgent     │───▶│  Letta Agents   │
│   (Frontend)    │    │   (Main Server)  │    │   (Memory)      │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌──────────────────┐
                       │  Browser Agents  │
                       │  (Stateless)     │
                       └──────────────────┘
```

The system consists of two main components:

- **Frontend (ui/)**: Modern React application with TypeScript and Tailwind CSS
- **Backend (server/)**: FastAPI-based Python server with multi-agent orchestration

## 🚀 Quick Start

### Prerequisites

- Python 3.8+
- Node.js 16+
- Docker (optional, for containerized deployment)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/superagent.git
   cd superagent
   ```

2. **Set up the backend**
   ```bash
   cd server
   pip install -r requirements.txt
   cp .env.example .env
   # Edit .env with your API keys and configuration
   ```

3. **Set up the frontend**
   ```bash
   cd ../ui
   npm install
   cp .env.example .env
   # Edit .env if needed (defaults should work for local development)
   ```

4. **Run the application**
   
   **Option A: Manual startup**
   ```bash
   # Terminal 1: Start backend servers
   cd server
   python browser_use_server.py &
   python letta_agents_server.py
   
   # Terminal 2: Start frontend
   cd ui
   npm run dev
   ```
   
   **Option B: Docker Compose**
   ```bash
   cd server
   docker-compose up --build
   ```

5. **Open the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8001
   - Letta Agents API: http://localhost:5001

## ⚙️ Configuration

### Required Environment Variables

Create a `.env` file in the `server/` directory with the following:

```env
# Required: LLM API Keys
OPENROUTER_API_KEY=your_openrouter_api_key_here
ANCHOR_API_KEY=your_anchor_browser_api_key_here

# Required for memory mode
LETTA_API_KEY=your_letta_api_key_here

# Optional: Additional LLM providers
OPENAI_API_KEY=your_openai_api_key_here
GOOGLE_API_KEY=your_google_api_key_here
AWS_ACCESS_KEY_ID=your_aws_access_key_here
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key_here

# Optional: Database and caching
SUPABASE_URL=your_supabase_url_here
SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

For the frontend, create a `.env` file in the `ui/` directory:

```env
VITE_API_URL=http://localhost:8001
```

## 📖 Usage

### Web Interface

1. Open http://localhost:5173 in your browser
2. Enter your task in the prompt box
3. Configure options (memory mode, device type)
4. Click submit and watch the agents work in real-time
5. View the synthesized results

### API Usage

#### Start Browser Sessions
```bash
curl -X POST "http://localhost:8001/start-browser" \
  -H "Content-Type: application/json" \
  -d '{
    "task": "Research the latest AI developments and create a summary report",
    "device_type": "desktop"
  }'
```

#### Execute Tasks
```bash
curl -X POST "http://localhost:8001/start-task" \
  -H "Content-Type: application/json" \
  -d '{
    "task": "Research the latest AI developments and create a summary report",
    "use_memory": true,
    "device_type": "desktop",
    "sessions": [/* sessions from previous call */]
  }'
```

## 🔧 Development

### Backend Development
```bash
cd server
pip install -r requirements.txt
python browser_use_server.py  # Main server
python letta_agents_server.py  # Memory agents server
```

### Frontend Development
```bash
cd ui
npm install
npm run dev  # Development server with hot reload
npm run build  # Production build
npm run lint  # Code linting
```

### Docker Development
```bash
cd server
docker-compose -f docker-compose.dev.yml up --build
```

## 🧪 Testing

Run the backend tests:
```bash
cd server
python test_new_functionality.py
```

Run frontend tests:
```bash
cd ui
npm test
```

## 📚 API Documentation

- **Main Server**: http://localhost:8001/docs (Swagger UI)
- **Letta Agents**: http://localhost:5001/docs (Swagger UI)

Key endpoints:
- `POST /start-browser` - Initialize browser sessions
- `POST /start-task` - Execute tasks across agents
- `GET /health` - Health check

## 🏭 Production Deployment

### Docker Compose (Recommended)
```bash
cd server
docker-compose up -d --build
```

### Manual Deployment
1. Set production environment variables
2. Build frontend: `cd ui && npm run build`
3. Serve built files with nginx/apache
4. Run backend with gunicorn: `gunicorn browser_use_server:app`

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Run tests: `npm test` (frontend) and `python test_new_functionality.py` (backend)
5. Commit your changes: `git commit -m 'Add amazing feature'`
6. Push to the branch: `git push origin feature/amazing-feature`
7. Open a Pull Request

### Development Guidelines

- Follow existing code style and conventions
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting PR

## 🔒 Security

- Never commit API keys or sensitive credentials
- All API keys should be stored in `.env` files (which are gitignored)
- Use environment variables for configuration
- Follow security best practices for web applications

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [browser-use](https://github.com/browser-use/browser-use) for browser automation capabilities
- [Letta](https://github.com/letta-ai/letta) for memory-enabled agents
- [FastAPI](https://fastapi.tiangolo.com/) for the robust web framework
- [React](https://reactjs.org/) and [TypeScript](https://www.typescriptlang.org/) for the modern frontend
- [Anchor Browser](https://anchorbrowser.io/) for cloud browser infrastructure

## 🐛 Support

If you encounter any issues:

1. Check the [Issues](https://github.com/your-username/superagent/issues) page
2. Review the documentation in `server/README.md` and `ui/README.md`
3. Ensure all environment variables are properly configured
4. Check the logs for error messages

---

**Note**: This project is under active development. APIs and features may change between releases.