import pytest
import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from fastapi.testclient import TestClient
from fastapi import HTTPException

# Need to make sure imports work. If we run pytest from backend dir:
from main import app, validate_request_history, ChatMessage
from prompts import build_system_prompt

client = TestClient(app)

# --- Unit Tests ---

def test_build_system_prompt_contains_constraints():
    prompt = build_system_prompt("Grumpy Gus", "A very grumpy old man.", "I apologize.")
    
    assert "Grumpy Gus" in prompt
    assert "A very grumpy old man." in prompt
    # Check that the negative constraint is heavily emphasized
    assert "I apologize." in prompt
    assert "NO circumstances" in prompt or "never say" in prompt.lower()
    assert "strict rule" in prompt.lower()

def test_validate_request_history_under_limit():
    # 4 user turns should pass without exception
    history = [
        ChatMessage(role="user", content="hello"),
        ChatMessage(role="model", content="hi"),
        ChatMessage(role="user", content="hello 2"),
        ChatMessage(role="model", content="hi 2"),
        ChatMessage(role="user", content="hello 3"),
        ChatMessage(role="model", content="hi 3"),
        ChatMessage(role="user", content="hello 4"),
    ]
    # If it raises, the test will fail
    validate_request_history(history)

def test_validate_request_history_over_limit():
    # 6 user turns should raise an HTTPException 400
    history = [ChatMessage(role="user", content=f"msg {i}") for i in range(6)]
    
    with pytest.raises(HTTPException) as excinfo:
        validate_request_history(history)
    
    assert excinfo.value.status_code == 400
    assert "exceeded the maximum" in excinfo.value.detail or "reached the maximum" in excinfo.value.detail

# --- Integration Tests ---

# We need to mock the Gemini SDK. 
# main.py calls get_genai_client().models.generate_content(...)

class MockGenerateContentResponse:
    def __init__(self, text):
        self.text = text

class MockModels:
    def generate_content(self, model, contents, config):
        return MockGenerateContentResponse("I am a grumpy mocked response.")

class MockGenaiClient:
    def __init__(self):
        self.models = MockModels()

def mock_get_genai_client():
    return MockGenaiClient()

def test_chat_endpoint_happy_path(monkeypatch):
    # Mock the dependency or the function
    import main
    monkeypatch.setattr(main, "get_genai_client", mock_get_genai_client)
    
    payload = {
        "characterName": "Grumpy Gus",
        "personality": "A grumpy man",
        "neverSay": "I am sorry",
        "history": [
            {"role": "user", "content": "Say hello!"}
        ]
    }
    
    response = client.post("/api/chat", json=payload)
    
    assert response.status_code == 200
    data = response.json()
    assert data["reply"] == "I am a grumpy mocked response."
