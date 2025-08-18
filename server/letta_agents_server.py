import time
import uuid
from typing import Any
import asyncio

import uvicorn
from fastapi import FastAPI, Request
from letta_client import Letta
from pydantic import BaseModel

from config import Config
from models import GPTResponse
import logging

logger = logging.getLogger(__name__)

agent_instances = {}

LETTA_TIMEOUT = 120.0


def create_letta_client() -> Letta:
    return Letta(
        token=Config.LETTA_API_KEY,
        base_url="https://api.letta.com",
        timeout=LETTA_TIMEOUT
    )


async def call_letta(operation_name: str, operation_func) -> Any:
    logger.info(f"Executing {operation_name}")
    result = await asyncio.to_thread(operation_func)
    logger.info(f"{operation_name} completed successfully")
    return result


app = FastAPI(title="Letta Planning API")


class AgentCreateRequest(BaseModel):
    model: str
    embedding: str


class AgentCreateResponse(BaseModel):
    agent_id: str


@app.post("/agent/create", response_model=AgentCreateResponse)
async def create_agent(request: AgentCreateRequest) -> AgentCreateResponse:
    model = request.model
    embedding = request.embedding
    client = create_letta_client()
    new_agent = client.agents.create(
        model=model,
        embedding=embedding,
    )
    agent_instances[new_agent.id] = new_agent
    logger.info(f"Created Letta agent {new_agent.id} with model: {model}")
    return AgentCreateResponse(agent_id=new_agent.id)


@app.post("/{agent_id}/chat/completions")
async def agent_chat_completions(agent_id: str, request: Request):
    body = await request.json()
    messages = body.get("messages", [])

    agent_state = agent_instances.get(agent_id)
    if agent_state is None:
        def _get():
            c = create_letta_client()
            if hasattr(c.agents, "get"):
                return c.agents.get(agent_id)
            return c.agents.retrieve(agent_id)
        agent_state = await call_letta(f"get agent {agent_id}", _get)
        agent_instances[agent_id] = agent_state

    if "response_format" in body:
        def _modify():
            c = create_letta_client()
            return c.agents.modify(agent_id=agent_state.id, response_format=body["response_format"])
        agent_state = await call_letta(f"modify agent {agent_id}", _modify)

    def _send():
        c = create_letta_client()
        return c.agents.messages.create(agent_id=agent_state.id, messages=messages)
    letta_response = await call_letta(f"messages to agent {agent_id}", _send)

    assistant_content = ""
    for msg in letta_response.messages:
        if msg.message_type == "assistant_message":
            assistant_content = msg.content
            break
    if not assistant_content:
        assistant_content = "I'll help you navigate this website effectively."

    total_input_text = " ".join([m.get("content", "") for m in messages])
    prompt_tokens = len(total_input_text.split())
    completion_tokens = len(assistant_content.split())

    return GPTResponse(
        id=f"chatcmpl-{uuid.uuid4().hex}",
        created=int(time.time()),
        model="openai/gpt-4o-mini",
        usage={
            "prompt_tokens": prompt_tokens,
            "completion_tokens": completion_tokens,
            "total_tokens": prompt_tokens + completion_tokens,
        },
        choices=[{
            "index": 0,
            "message": {"role": "assistant", "content": assistant_content},
            "finish_reason": "stop",
        }],
    )


@app.get("/health")
async def health():
    return {"status": "ok"}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=5001)