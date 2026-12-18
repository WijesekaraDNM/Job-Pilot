import logging
import os
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
if not API_KEY:
    raise RuntimeError("GEMINI_API_KEY is missing. Add it to the .env file.")

MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
SYSTEM_PROMPT = "You are a friendly, helpful assistant. Keep answers clear and concise."

client = genai.Client(api_key=API_KEY)
app = FastAPI(title="Chatbot API")


class Message(BaseModel):
    role: Literal["user", "model"]
    text: str = Field(min_length=1, max_length=20000)


class ChatRequest(BaseModel):
    messages: list[Message] = Field(min_length=1)


@app.post("/chat")
async def chat(req: ChatRequest):
    # Send only recent turns to save free-tier tokens; history must start with a user turn.
    recent = req.messages[-20:]
    while recent and recent[0].role != "user":
        recent = recent[1:]
    if not recent:
        raise HTTPException(400, "No user message found.")

    contents = [types.Content(role=m.role, parts=[types.Part(text=m.text)]) for m in recent]

    try:
        stream = await client.aio.models.generate_content_stream(
            model=MODEL,
            contents=contents,
            config=types.GenerateContentConfig(system_instruction=SYSTEM_PROMPT),
        )
    except Exception:
        logging.exception("Gemini request failed")
        raise HTTPException(502, "The AI service rejected the request. Check the backend terminal.")

    async def generate():
        try:
            async for chunk in stream:
                if chunk.text:
                    yield chunk.text
        except Exception:
            logging.exception("Gemini stream failed")
            yield "\n\n[The reply was interrupted. Check the backend terminal.]"

    return StreamingResponse(generate(), media_type="text/plain; charset=utf-8")