import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Literal
from google import genai

from prompts import build_system_prompt

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatMessage(BaseModel):
    role: Literal["user", "model"]
    content: str

class ChatRequest(BaseModel):
    characterName: str
    personality: str
    neverSay: str
    history: List[ChatMessage]

class ChatResponse(BaseModel):
    reply: str

def validate_request_history(history: List[ChatMessage]):
    user_turns = sum(1 for msg in history if msg.role == "user")
    if user_turns > 5:
        raise HTTPException(status_code=400, detail="Conversation has exceeded the maximum of 5 messages.")

def get_genai_client():
    api_key = os.getenv("GEMINI_API_KEY", "dummy-key-for-tests")
    return genai.Client(api_key=api_key)

@app.post("/api/chat", response_model=ChatResponse)
def chat_endpoint(request: ChatRequest):
    validate_request_history(request.history)
    
    system_prompt = build_system_prompt(
        request.characterName, 
        request.personality, 
        request.neverSay
    )
    
    client = get_genai_client()
    
    contents = []
    for msg in request.history:
        contents.append({"role": msg.role, "parts": [{"text": msg.content}]})
        
    try:
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=contents,
            config={
                'system_instruction': system_prompt,
                'temperature': 0.7,
            }
        )
        return ChatResponse(reply=response.text or "")
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"LLM Error: {str(e)}")
