import asyncio
import json
import os
import random
from typing import Optional, Literal

import httpx
import uvicorn
from anchorbrowser import Anchorbrowser
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from openai import AsyncOpenAI
from pydantic import BaseModel
from supabase import create_client, Client

from browser_use import Agent, Controller
from browser_use.browser import BrowserProfile, BrowserSession
from browser_use.llm import ChatAnthropicBedrock, ChatGoogle, ChatOpenAI, ChatGroq

from config import Config, MODEL_CONFIGS

load_dotenv()

PLANNER_HOST = os.getenv("PLANNER_HOST", "localhost")

ATTACH_BACKOFF = (0.8, 1.5)
attach_slot = asyncio.Semaphore(2)
AGENT_CONCURRENCY = int(os.getenv("AGENT_CONCURRENCY", "6"))
agent_slot = asyncio.Semaphore(AGENT_CONCURRENCY)
llm_semaphore = asyncio.Semaphore(Config.LLM_CONCURRENCY_LIMIT)


def random_model() -> str:
    models = [m for m in MODEL_CONFIGS.keys() if m != "local"]
    selected_model = random.choice(models)
    print(f"🎲 Randomly selected model: {selected_model}")
    return selected_model


if Config.SUPABASE_URL and Config.SUPABASE_ANON_KEY:
    supabase: Client = create_client(Config.SUPABASE_URL, Config.SUPABASE_ANON_KEY)
else:
    print("Warning: Supabase credentials not found. Agent caching will be disabled.")
    supabase = None

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=Config.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class StartBrowsersRequest(BaseModel):
    task: str
    device_type: Literal["desktop", "mobile"]


class StartTaskRequest(BaseModel):
    task: str
    use_memory: bool
    sessions: list[dict]
    device_type: Literal["desktop", "mobile"]
    model: Optional[str] = None


async def get_multiple_cached_agents(
    model: str,
    subtasks: list[str],
    device_type: str
) -> list[Optional[str]]:
    if not supabase:
        return [None] * len(subtasks)

    def _fetch_agents():
        return (
            supabase.table('cached_agents')
            .select('agent_id, subtask')
            .eq('model', model)
            .eq('device_type', device_type)
            .order('created_at', desc=True)
            .execute()
        )

    response = await asyncio.to_thread(_fetch_agents)
    available_agents = response.data if response.data else []

    assigned_agents = [None] * len(subtasks)
    used_agent_ids = set()

    for i, subtask in enumerate(subtasks):
        for agent_data in available_agents:
            if (
                agent_data['subtask'] == subtask and
                agent_data['agent_id'] not in used_agent_ids
            ):
                assigned_agents[i] = agent_data['agent_id']
                used_agent_ids.add(agent_data['agent_id'])
                print(f"✅ Assigned cached agent {agent_data['agent_id']} to subtask: {subtask}")
                break

    return assigned_agents


async def cache_letta_agent(agent_id: str, device_type: str, subtask: str, model: str):
    if not supabase:
        return
    supabase.table('cached_agents').insert({
        'agent_id': agent_id,
        'device_type': device_type,
        'subtask': subtask,
        'model': model,
    }).execute()


async def split_task_into_subtasks(task: str) -> list[str]:
    if Config.USE_LOCAL_LLM and Config.LOCAL_LLM_URL:
        client = AsyncOpenAI(base_url=Config.LOCAL_LLM_URL)
        model = Config.LOCAL_LLM_MODEL
    else:
        client = AsyncOpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=Config.OPENROUTER_API_KEY,
        )
        model = Config.OPENROUTER_MODEL

    system_prompt = """
    You are a task decomposition expert. Your job is to break down complex tasks 
    into smaller, manageable subtasks that can be executed by different 
    specialized agents.

    Rules for task decomposition:
    1. Break the task into independent subtasks (between 1 and as many as needed).
    2. Each subtask should be clear and actionable.
    3. Subtasks should be able to run in parallel when possible.
    4. Return the result as a JSON object with a "subtasks" array.
    5. Each subtask should be a complete, self-contained instruction.

    Important! Later I will ask you to synthesize the results of these subtasks 
    into a final answer. For now, just focus on splitting the task into workers; 
    don’t ask about the combination final step.

    Example:
    Input: "Visit Facebook, Instagram, and Linkedin, find the latest AI news from the past week."
    Output: {
        "subtasks": [
            "Visit Facebook and find the latest AI news from the past week",
            "Visit Instagram and find the latest AI news from the past week",
            "Visit Linkedin and find the latest AI news from the past week"
        ]
    }
    """

    user_content = f"Break down this task into subtasks: {task}"

    completion = await client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_content}
        ],
        temperature=0.3,
        response_format={"type": "json_object"}
    )

    response_content = completion.choices[0].message.content
    result = json.loads(response_content)

    if "subtasks" not in result or not isinstance(result["subtasks"], list):
        raise ValueError("Invalid subtask decomposition response")

    return result["subtasks"]


async def combine_agent_results(original_task: str, agent_results: list[str]) -> str:
    if Config.USE_LOCAL_LLM and Config.LOCAL_LLM_URL:
        client = AsyncOpenAI(base_url=Config.LOCAL_LLM_URL)
        model = Config.LOCAL_LLM_MODEL
    else:
        client = AsyncOpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=Config.OPENROUTER_API_KEY,
        )
        model = Config.OPENROUTER_MODEL

    system_prompt = """
    You are a result synthesis expert. Your job is to combine multiple agent 
    results into a single, coherent, and comprehensive final answer.

    Guidelines:
    1. Analyze all the agent results.
    2. Identify common themes and key information.
    3. Resolve any contradictions by using the most reliable information.
    4. Create a well-structured, comprehensive response.
    5. Ensure the final answer directly addresses the original task.
    6. Remove redundancy while preserving important details.
    """

    formatted_results = "\n".join(
        [f"Agent {i+1}: {result}" for i, result in enumerate(agent_results)]
    )

    user_content = (
        f"Original Task: {original_task}\n"
        f"Agent Results:\n{formatted_results}\n\n"
        "Combine these results into a comprehensive final answer that addresses the original task."
    )

    completion = await client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_content}
        ],
        temperature=0.3
    )

    return completion.choices[0].message.content


async def create_letta_agent(model: str, embedding: str) -> str:
    async with httpx.AsyncClient(timeout=30.0) as client:
        r = await client.post(f"http://{PLANNER_HOST}:5001/agent/create",
                              json={"model": model, "embedding": embedding})
        return r.json()["agent_id"]


async def anchor_init(device_type: Literal["desktop", "mobile"], max_retries: int = 3) -> str:
    if device_type == "mobile":
        viewport_config = {"active": True, "width": 375, "height": 667}
    else:
        viewport_config = {"active": True, "width": 1920, "height": 1080}
    browser_configuration = {
        "session": {"recorded": False, "max_duration": 10, "idle_timeout": 3},
        "browser": {
            "adblock": {"active": False},
            "popup_blocker": {"active": False},
            "captcha_solver": {"active": False},
            "headless": {"active": False},
            "viewport": viewport_config,
            "fullscreen": {"active": False},
            "disable_web_security": {"active": True},
        },
    }
    
    for attempt in range(max_retries):
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                resp = await client.post(
                    "https://api.anchorbrowser.io/api/v1/sessions",
                    headers={"anchor-api-key": Config.ANCHOR_API_KEY, "Content-Type": "application/json"},
                    json=browser_configuration,
                )
            print(f"Anchor API Status Code: {resp.status_code}")
            print(f"Anchor API Response: {resp.text}")
            data = resp.json()
            
            if "error" in data and data["error"].get("message") == "No browser available":
                if attempt < max_retries - 1:
                    wait_time = (5 ** attempt) + random.uniform(2, 5)
                    print(f"No browser available, retrying in {wait_time:.2f}s (attempt {attempt + 1}/{max_retries})")
                    await asyncio.sleep(wait_time)
                    continue
                else:
                    raise ValueError(f"No browser available after {max_retries} attempts")
            
            if "data" in data:
                return data["data"]["id"]
            if "id" in data:
                return data["id"]
            raise ValueError(f"Unexpected Anchor API response format: {data}")
            
        except ValueError:
            raise
        except Exception as e:
            if attempt < max_retries - 1:
                wait_time = (5 ** attempt) + random.uniform(2, 5)
                print(f"Anchor API error: {e}, retrying in {wait_time:.2f}s (attempt {attempt + 1}/{max_retries})")
                await asyncio.sleep(wait_time)
                continue
            else:
                raise ValueError(f"Anchor API failed after {max_retries} attempts: {e}")


async def _run_with_agent_slot(coro):
    async with agent_slot:
        return await coro


async def execute_subtask_with_letta(agent_id: str, subtask: str, model: str, session_id: str) -> str:
    async with attach_slot:
        await asyncio.sleep(random.uniform(*ATTACH_BACKOFF))

    cdp_url = f'wss://connect.anchorbrowser.io?apiKey={Config.ANCHOR_API_KEY}&sessionId={session_id}'
    browser_session = BrowserSession(
        headless=False,
        cdp_url=cdp_url,
        browser_profile=BrowserProfile(keep_alive=False, highlight_elements=False, viewport_expansion=0),
    )
    controller = Controller()

    model_provider = MODEL_CONFIGS[model]["provider"]
    model_browser_use = MODEL_CONFIGS[model]["browser_use_model"]
    if model_provider == "openai":
        llm = ChatOpenAI(base_url=f"http://{PLANNER_HOST}:5001/{agent_id}", model=model_browser_use)
    elif model_provider == "local":
        llm = ChatOpenAI(base_url=Config.LOCAL_LLM_URL, model=model_browser_use)
    else:
        raise ValueError(f"Unknown provider for model {model}")

    agent = Agent(
        task=subtask, llm=llm, enable_memory=False, use_vision=False,
        controller=controller, browser_session=browser_session,
    )

    async with llm_semaphore:
        print(f"🔄 Acquired LLM semaphore for Letta agent {agent_id} ({llm_semaphore._value} slots remaining)")
        history = await agent.run(max_steps=5)
        print(f"✅ Released LLM semaphore for Letta agent {agent_id}")

    return history.final_result()


async def execute_subtask(subtask: str, model: str, session_id: str) -> str:
    async with attach_slot:
        await asyncio.sleep(random.uniform(*ATTACH_BACKOFF))

    browser_session = BrowserSession(
        headless=False,
        cdp_url=f'wss://connect.anchorbrowser.io?apiKey={Config.ANCHOR_API_KEY}&sessionId={session_id}',
        browser_profile=BrowserProfile(keep_alive=False, highlight_elements=False, viewport_expansion=0),
    )

    model_provider = MODEL_CONFIGS[model]["provider"]
    model_browser_use = MODEL_CONFIGS[model]["browser_use_model"]
    if model_provider == "openai":
        llm = ChatOpenAI(model=model_browser_use)
    elif model_provider == "local":
        llm = ChatOpenAI(model=model_browser_use, base_url=Config.LOCAL_LLM_URL)
    elif model_provider == "google":
        llm = ChatGoogle(model=model_browser_use, api_key=Config.GOOGLE_API_KEY)
    elif model_provider == "anthropic_aws_bedrock":
        llm = ChatAnthropicBedrock(model=model_browser_use, aws_region=Config.AWS_REGION)
    elif model_provider == "xai":
        llm = ChatGroq(model=model_browser_use)
    else:
        raise ValueError(f"Unknown provider for model {model}")

    agent = Agent(
        task=subtask, llm=llm, enable_memory=False, use_vision=False,
        controller=Controller(), browser_session=browser_session,
    )

    async with llm_semaphore:
        print(f"🔄 Acquired LLM semaphore for browser agent ({llm_semaphore._value} slots remaining)")
        history = await agent.run(max_steps=5)
        print(f"✅ Released LLM semaphore for browser agent")

    return history.final_result()


async def _execute_single_letta_task(subtask: str, session_id: str, model: str, letta_agent_id: str) -> str:
    try:
        return await _run_with_agent_slot(execute_subtask_with_letta(letta_agent_id, subtask, model, session_id))
    finally:
        Anchorbrowser(api_key=Config.ANCHOR_API_KEY).sessions.delete(session_id)


async def _execute_single_task(subtask: str, session_id: str, model: Optional[str]) -> str:
    model_name = model or random_model()
    try:
        return await _run_with_agent_slot(execute_subtask(subtask, model_name, session_id))
    finally:
        Anchorbrowser(api_key=Config.ANCHOR_API_KEY).sessions.delete(session_id)


async def execute_tasks_with_letta_agents(subtasks: list[str], session_ids: list[str], device_type: str, model_name: Optional[str]) -> list[str]:
    model = model_name or "gpt"
    letta_model = MODEL_CONFIGS[model]["letta_model"]
    embedding = MODEL_CONFIGS[model]["embedding"]

    print(f"🔍 Fetching unique cached agents for {len(subtasks)} subtasks...")
    cached_agents = await get_multiple_cached_agents(letta_model, subtasks, device_type)
    final_agent_ids = []
    agents_to_create = []

    for i, (subtask, cached_agent_id) in enumerate(zip(subtasks, cached_agents)):
        if cached_agent_id:
            final_agent_ids.append(cached_agent_id)
        else:
            final_agent_ids.append(None)
            agents_to_create.append((i, subtask))

    if agents_to_create:
        print(f"🔨 Creating {len(agents_to_create)} new Letta agents...")
        create_tasks = [
            create_letta_agent(model=letta_model, embedding=embedding)
            for _ in agents_to_create
        ]
        new_agent_ids = await asyncio.gather(*create_tasks)

        cache_tasks = []
        for (index, subtask), new_agent_id in zip(agents_to_create, new_agent_ids):
            final_agent_ids[index] = new_agent_id
            cache_tasks.append(
                cache_letta_agent(
                    agent_id=new_agent_id,
                    device_type=device_type,
                    subtask=subtask,
                    model=letta_model
                )
            )

        if cache_tasks:
            await asyncio.gather(*cache_tasks)

    print(f"✅ Agent assignment complete. Using {len([a for a in cached_agents if a])} cached + {len(agents_to_create)} new agents")

    tasks = [
        _execute_single_letta_task(subtask, session_id, model, agent_id)
        for subtask, session_id, agent_id in zip(subtasks, session_ids, final_agent_ids)
    ]

    return await asyncio.gather(*tasks)


async def execute_tasks(subtasks: list[str], session_ids: list[str], model: Optional[str]) -> list[str]:
    tasks = [_execute_single_task(st, sid, model) for st, sid in zip(subtasks, session_ids)]
    return await asyncio.gather(*tasks)


async def run_subtasks(subtasks: list[str], use_memory: bool, session_ids: list[str], device_type: str, model: Optional[str]) -> list[str]:
    if use_memory:
        return await execute_tasks_with_letta_agents(subtasks, session_ids, device_type, model)
    return await execute_tasks(subtasks, session_ids, model)


@app.post("/start-browser")
async def start_browsers(request: StartBrowsersRequest):
    subtasks = await split_task_into_subtasks(request.task)

    if not subtasks:
        return []

    print(f"🚀 /start-browser: creating {len(subtasks)} sessions for device_type={request.device_type}")

    session_ids = await asyncio.gather(
        *[anchor_init(device_type=request.device_type) for _ in subtasks]
    )

    print("subtasks:", subtasks)
    print(f"✅ /start-browser: created {len(session_ids)}/{len(subtasks)} sessions")

    return [
        {"subtask": subtask, "session_id": session_id}
        for subtask, session_id in zip(subtasks, session_ids)
    ]


@app.post("/start-task")
async def start_task(request: StartTaskRequest):
    subtasks = [session["subtask"] for session in request.sessions]
    session_ids = [session["session_id"] for session in request.sessions]
    
    results = await run_subtasks(
        subtasks=subtasks,
        use_memory=request.use_memory,
        session_ids=session_ids,
        device_type=request.device_type,
        model=request.model,
    )
    final_answer = await combine_agent_results(request.task, results)
    return {"final_answer": final_answer}


@app.get("/health")
async def health():
    return {"status": "ok"}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)
