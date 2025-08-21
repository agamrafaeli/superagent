import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
    LETTA_API_KEY = os.getenv("LETTA_API_KEY")
    ANCHOR_API_KEY = os.getenv("ANCHOR_API_KEY")
    GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
    AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")
    AWS_ACCESS_KEY_ID = os.getenv("AWS_ACCESS_KEY_ID")

    LOCAL_LLM_URL = os.getenv("LOCAL_LLM_URL")
    LOCAL_LLM_MODEL = os.getenv("LOCAL_LLM_MODEL", "llama3")
    USE_LOCAL_LLM = os.getenv("USE_LOCAL_LLM", "false").lower() in ("1", "true", "yes")

    ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:5173").split(",")
    
    LLM_CONCURRENCY_LIMIT = int(os.getenv("LLM_CONCURRENCY_LIMIT", "6"))
    
    SUPABASE_URL = os.getenv("SUPABASE_URL")
    SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")
    
    OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "openai/gpt-4o-mini")

    AWS_REGION = os.getenv("AWS_REGION", "us-east-1")


MODEL_CONFIGS = {
    "gpt": {
        "provider": "openai",
        "letta_model": "openai/gpt-4.1",
        "browser_use_model": "gpt-4.1",
        "embedding": "openai/text-embedding-3-small",
    },
    "gemini": {
        "provider": "google",
        "letta_model": "google/gemini-2.5-flash",
        "browser_use_model": "gemini-2.5-flash",
        "embedding": "openai/text-embedding-3-small",
    },
    "claude": {
        "provider": "anthropic_aws_bedrock",
        "letta_model": "anthropic/claude-sonnet-4-20250514",
        "browser_use_model": "us.anthropic.claude-sonnet-4-20250514-v1:0",
        "embedding": "openai/text-embedding-3-small",
    },
    "groq": {
        "provider": "xai",
        "letta_model": "xai/grok-2-1212",
        "browser_use_model": "meta-llama/llama-4-maverick-17b-128e-instruct",
        "embedding": "openai/text-embedding-3-small",
    },
}

if Config.LOCAL_LLM_URL:
    MODEL_CONFIGS["local"] = {
        "provider": "local",
        "letta_model": Config.LOCAL_LLM_MODEL,
        "browser_use_model": Config.LOCAL_LLM_MODEL,
        "embedding": "openai/text-embedding-3-small",
    }
