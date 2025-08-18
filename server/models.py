"""
Pydantic models for SuperAgent API requests and responses.

This module defines the data structures used throughout the SuperAgent system
for API communication, validation, and serialization.
"""

from typing import Dict, List, Optional, Any, Literal
from pydantic import BaseModel, Field


class Message(BaseModel):
    """A chat message with role and content."""
    role: str = Field(..., description="The role of the message sender (user/assistant)")
    content: str = Field(..., description="The content of the message")


class ChatRequest(BaseModel):
    """Request model for chat completions."""
    messages: List[Message] = Field(..., description="List of chat messages")
    model: Optional[str] = Field(None, description="LLM model to use")
    temperature: Optional[float] = Field(0.7, ge=0.0, le=2.0, description="Sampling temperature")
    max_tokens: Optional[int] = Field(None, gt=0, description="Maximum tokens to generate")


class ChatResponse(BaseModel):
    """Response model for chat completions."""
    response: str = Field(..., description="The agent's response")
    state: Optional[Dict[str, Any]] = Field(None, description="Current state of agent attributes")


class Usage(BaseModel):
    """Token usage statistics."""
    prompt_tokens: int = Field(..., ge=0, description="Number of tokens in the prompt")
    completion_tokens: int = Field(..., ge=0, description="Number of tokens in the completion")
    total_tokens: int = Field(..., ge=0, description="Total number of tokens used")


class Choice(BaseModel):
    """A completion choice from the LLM."""
    index: int = Field(..., ge=0, description="Choice index")
    message: Message = Field(..., description="The message content")
    finish_reason: str = Field(..., description="Reason for completion finish")


class GPTResponse(BaseModel):
    """OpenAI-compatible response format."""
    id: str = Field(..., description="Unique identifier for the completion")
    object: str = Field("chat.completion", description="Object type")
    created: int = Field(..., description="Unix timestamp of creation")
    model: str = Field(..., description="Model used for completion")
    usage: Usage = Field(..., description="Token usage statistics")
    choices: List[Choice] = Field(..., description="List of completion choices")


class TaskRequest(BaseModel):
    """Request model for task execution."""
    task: str = Field(..., min_length=1, max_length=5000, description="Task description")
    use_memory: bool = Field(False, description="Whether to use memory-enabled agents")
    model: Optional[str] = Field(None, description="LLM model to use")
    max_steps: Optional[int] = Field(10, ge=1, le=50, description="Maximum execution steps")


class TaskResponse(BaseModel):
    """Response model for task execution."""
    task_id: str = Field(..., description="Unique task identifier")
    result: str = Field(..., description="Task execution result")
    status: Literal["completed", "failed", "timeout"] = Field(..., description="Task status")
    subtasks: Optional[List[str]] = Field(None, description="Generated subtasks")
    execution_time: Optional[float] = Field(None, ge=0, description="Execution time in seconds")


class AgentInfo(BaseModel):
    """Information about an agent instance."""
    agent_id: str = Field(..., description="Unique agent identifier")
    model: str = Field(..., description="LLM model used by the agent")
    created_at: str = Field(..., description="ISO timestamp of agent creation")
    status: Literal["active", "idle", "terminated"] = Field(..., description="Agent status")


class HealthResponse(BaseModel):
    """Health check response."""
    status: Literal["healthy", "degraded", "unhealthy"] = Field(..., description="Service status")
    version: str = Field(..., description="Application version")
    uptime: float = Field(..., ge=0, description="Uptime in seconds")
    services: Dict[str, bool] = Field(..., description="Status of dependent services")


class ErrorResponse(BaseModel):
    """Error response format."""
    error: str = Field(..., description="Error type")
    message: str = Field(..., description="Human-readable error message")
    code: Optional[int] = Field(None, description="Error code")
    details: Optional[Dict[str, Any]] = Field(None, description="Additional error details")