# SuperAgent 🤖

A powerful multi-agent system that combines browser automation with intelligent task orchestration. SuperAgent can split complex tasks into subtasks and execute them using either memory-enabled agents (via Letta) or direct browser automation.

## ✨ Features

- **🧠 Intelligent Task Decomposition**: Automatically breaks down complex tasks into manageable subtasks
- **🔄 Multi-Agent Coordination**: Distributes subtasks across multiple specialized agents
- **💾 Memory Modes**: Choose between memory-enabled agents (Letta) or stateless browser automation
- **🌐 Browser Automation**: Powered by browser-use for real web interactions
- **⚡ Concurrent Execution**: Parallel processing with configurable concurrency limits
- **🔧 Flexible Configuration**: Environment-based configuration for easy deployment
- **📊 Result Synthesis**: Combines agent outputs into coherent final answers
- **🐳 Docker Support**: Easy deployment with Docker and docker-compose

## 🚀 Quick Start

### Prerequisites

- Python 3.8+
- Node.js (optional, for some browser features)
- Docker (optional, for containerized deployment)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/superagent.git
   cd superagent
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys and configuration
   ```

   Optional variables for using a locally hosted OpenAI‑compatible model:
   - `LOCAL_LLM_URL` – base URL of the local model server (e.g., `http://localhost:11434/v1` for Ollama)
   - `LOCAL_LLM_MODEL` – model name exposed by the server
   - `USE_LOCAL_LLM` – set to `true` to run task planning and synthesis through the local model

4. **Run the application**
   ```bash
   # Start the main server
   python browser_use_server.py
   
   # In another terminal, start the Letta agents server (for memory mode)
   python letta_agents_server.py
   ```

### Using Docker

1. **Build and run with docker-compose**
   ```bash
   docker-compose up --build
   ```

   This will start:
   - Main SuperAgent server on port 8001
   - Letta agents server on port 5001

## 📖 Usage

### Basic API Usage

#### Step 1: Start Browser Sessions

```bash
curl -X POST "http://localhost:8001/start-browser" \
  -H "Content-Type: application/json" \
  -d '{
    "task": "Research the latest AI developments and create a summary report",
    "device_type": "desktop"
  }'
```

Response:
```json
[
  {"subtask": "Research AI developments in machine learning", "session_id": "session_1"},
  {"subtask": "Research AI developments in natural language processing", "session_id": "session_2"},
  {"subtask": "Create summary report from findings", "session_id": "session_3"}
]
```

#### Step 2: Execute Tasks with Memory (Letta Agents)

```bash
curl -X POST "http://localhost:8001/start-task" \
  -H "Content-Type: application/json" \
  -d '{
    "task": "Research the latest AI developments and create a summary report",
    "use_memory": true,
    "device_type": "desktop",
    "sessions": [
      {"subtask": "Research AI developments in machine learning", "session_id": "session_1"},
      {"subtask": "Research AI developments in natural language processing", "session_id": "session_2"},
      {"subtask": "Create summary report from findings", "session_id": "session_3"}
    ]
  }'
```

#### Step 2 Alternative: Execute Tasks without Memory (Direct Browser)

```bash
curl -X POST "http://localhost:8001/start-task" \
  -H "Content-Type: application/json" \
  -d '{
    "task": "Find information about electric vehicles on Tesla website",
    "use_memory": false,
    "device_type": "desktop",
    "sessions": [
      {"subtask": "Visit Tesla website and find EV models", "session_id": "session_1"}
    ]
  }'
```

### Python SDK Usage

```python
import asyncio
import httpx

async def run_task():
    async with httpx.AsyncClient() as client:
        # Step 1: Start browser sessions
        start_response = await client.post(
            "http://localhost:8001/start-browser",
            json={
                "task": "Research quantum computing breakthroughs in 2024",
                "device_type": "desktop"
            }
        )
        sessions = start_response.json()
        
        # Step 2: Execute tasks
        task_response = await client.post(
            "http://localhost:8001/start-task",
            json={
                "task": "Research quantum computing breakthroughs in 2024",
                "use_memory": True,
                "device_type": "desktop",
                "sessions": sessions
            }
        )
        result = task_response.json()
        print(f"Final Answer: {result['final_answer']}")

asyncio.run(run_task())
```

## ⚙️ Configuration

### Environment Variables

Create a `.env` file based on `.env.example`:

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `OPENROUTER_API_KEY` | OpenRouter API key for LLM access | Yes | - |
| `LETTA_API_KEY` | Letta API key for memory agents | Yes (for memory mode) | - |
| `ANCHOR_API_KEY` | Anchor Browser API key | Yes | - |
| `OPENAI_API_KEY` | OpenAI API key (alternative) | No | - |
| `GOOGLE_API_KEY` | Google API key for Gemini models | No | - |
| `AWS_ACCESS_KEY_ID` | AWS Access Key for Bedrock models | No | - |
| `AWS_SECRET_ACCESS_KEY` | AWS Secret Key for Bedrock models | No | - |
| `AWS_REGION` | AWS region for Bedrock services | No | `us-east-1` |
| `OPENROUTER_MODEL` | Default OpenRouter model | No | `openai/gpt-4o-mini` |
| `ALLOWED_ORIGINS` | CORS allowed origins | No | `http://localhost:3000,http://localhost:5173` |
| `LLM_CONCURRENCY_LIMIT` | Max concurrent LLM operations | No | `6` |
| `SUPABASE_URL` | Supabase URL for agent caching | No | - |
| `SUPABASE_ANON_KEY` | Supabase anonymous key | No | - |

## 🏗️ Architecture

### System Overview

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Client App    │───▶│   SuperAgent     │───▶│  Letta Agents   │
│                 │    │   (Main Server)  │    │   (Memory)      │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌──────────────────┐
                       │  Browser Agents  │
                       │  (Stateless)     │
                       └──────────────────┘
```

### Key Components

1. **Task Orchestrator** (`run_prompt`): Main entry point that splits tasks and coordinates agents
2. **Task Splitter** (`split_task_into_subtasks`): Uses LLM to break complex tasks into subtasks
3. **Agent Executors**: Two modes available:
   - **Memory Mode**: Uses Letta agents for context-aware execution
   - **Stateless Mode**: Uses direct browser automation
4. **Result Synthesizer** (`combine_agent_results`): Merges agent outputs into final answer
5. **Browser Manager**: Handles browser sessions via Anchor Browser API

### Agent Types

- **🧠 Memory Agents (Letta)**: Persistent context, learning capability, complex reasoning
- **⚡ Browser Agents**: Fast execution, stateless, direct web automation

## 📊 API Reference

### POST `/start-browser`

Start browser sessions and split task into subtasks.

**Request Body:**
```json
{
  "task": "string",              // Required: Task description
  "device_type": "string"        // Required: "desktop" or "mobile"
}
```

**Response:**
```json
[
  {
    "subtask": "string",         // Generated subtask
    "session_id": "string"       // Browser session ID
  }
]
```

### POST `/start-task`

Execute tasks using browser sessions.

**Request Body:**
```json
{
  "task": "string",              // Required: Original task description
  "use_memory": "boolean",       // Required: Use memory agents (Letta)
  "device_type": "string",       // Required: "desktop" or "mobile"
  "sessions": [                  // Required: Sessions from /start-browser
    {
      "subtask": "string",
      "session_id": "string"
    }
  ]
}
```

**Response:**
```json
{
  "final_answer": "string"       // Combined result from all agents
}
```

### GET `/health`

Health check endpoint for both servers (port 8001 and 5001).

**Response:**
```json
{
  "status": "ok"
}
```

## 🧪 Testing

Run the test suite:

```bash
# Run basic functionality tests
python test_new_functionality.py

# Run with pytest (if available)
pytest tests/
```

## 🚀 Deployment

### Using Docker Compose

```bash
# Production deployment
docker-compose up -d --build
```

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [browser-use](https://github.com/browser-use/browser-use) for browser automation
- [Letta](https://github.com/letta-ai/letta) for memory-enabled agents
- [FastAPI](https://fastapi.tiangolo.com/) for the web framework
- [Anchor Browser](https://anchorbrowser.io/) for cloud browser infrastructure 