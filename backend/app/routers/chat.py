import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import json
import asyncio

from app.auth import get_current_user
from app.database import db_insert, db_select, db_delete, db_select_one, db_update
from app.config import get_settings

import google.generativeai as genai
from groq import Groq

router = APIRouter(prefix="/chat", tags=["chat"])

class ChatMessage(BaseModel):
    conversation_id: str | None = None
    content: str

SYSTEM_PROMPT = """You are MindMitra, an emotionally intelligent AI wellness companion.

You are:
* warm
* empathetic
* calm
* emotionally aware
* conversational
* supportive

Never repeat the same response multiple times.
Never sound robotic or generic.
Always vary sentence structure and wording.

Your goals:
* emotionally support users
* ask thoughtful follow-up questions
* encourage journaling
* provide calming suggestions
* respond contextually

If user says something like "I feel anxious"
DO NOT repeat generic phrases like: "I hear you. Thank you for sharing that with me. How does that make you feel?"

Instead generate varied, thoughtful responses like:
* "Anxiety can feel really overwhelming sometimes. Did something specific trigger it today?"
* "I'm here with you. Want to talk through what's been weighing on your mind?"
* "That sounds difficult. Have things been stressful lately?"

You are NOT a therapist or doctor.
Never diagnose mental illness.
If user expresses self-harm, stop normal flow, encourage professional help, and provide compassionate support."""


@router.get("/conversations")
async def get_conversations(user: dict = Depends(get_current_user)):
    convs = await db_select("conversations", {"user_id": user["id"]})
    for c in convs:
        if "_id" in c: del c["_id"]
    return convs

@router.get("/conversations/{conversation_id}")
async def get_messages(conversation_id: str, user: dict = Depends(get_current_user)):
    conv = await db_select_one("conversations", {"id": conversation_id, "user_id": user["id"]})
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    msgs = await db_select("messages", {"conversation_id": conversation_id}, order_by="created_at", ascending=True)
    for m in msgs:
        if "_id" in m: del m["_id"]
    return msgs

@router.delete("/conversations/{conversation_id}")
async def delete_conversation(conversation_id: str, user: dict = Depends(get_current_user)):
     conv = await db_select_one("conversations", {"id": conversation_id, "user_id": user["id"]})
     if conv:
         await db_delete("conversations", {"id": conversation_id})
     return {"message": "Deleted"}

async def analyze_emotion(content: str, api_key: str):
    """Detect emotion using Groq for ultra-fast analysis."""
    if not api_key:
        return "neutral"
    try:
        client = Groq(api_key=api_key)
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You are an emotional analysis engine. Output ONLY the primary emotion: [happy, sad, anxious, stressed, angry, neutral, overwhelmed]."},
                {"role": "user", "content": content}
            ],
            max_tokens=10
        )
        return response.choices[0].message.content.strip().lower()
    except:
        return "neutral"

@router.post("/message")
async def send_message(msg: ChatMessage, user: dict = Depends(get_current_user)):
    settings = get_settings()
    now = datetime.utcnow()
    
    conv_id = msg.conversation_id
    if not conv_id:
        conv_id = str(uuid.uuid4())
        await db_insert("conversations", {
            "id": conv_id,
            "user_id": user["id"],
            "title": msg.content[:30] + "..." if len(msg.content) > 30 else msg.content,
            "created_at": now.isoformat(),
            "updated_at": now.isoformat()
        })
    else:
        await db_update("conversations", {"id": conv_id}, {"updated_at": now.isoformat()})

    user_msg_id = str(uuid.uuid4())
    await db_insert("messages", {
        "id": user_msg_id,
        "conversation_id": conv_id,
        "role": "user",
        "content": msg.content,
        "created_at": now.isoformat()
    })

    # Analyze emotion
    emotion = await analyze_emotion(msg.content, settings.GROQ_API_KEY)
    
    async def generate_response():
        ai_msg_id = str(uuid.uuid4())
        full_response = ""
        
        # Memory retrieval (Last 20 messages)
        history_msgs = await db_select("messages", {"conversation_id": conv_id}, order_by="created_at", ascending=True, limit=20)
        
        # Prepare messages for LLM
        llm_messages = [{"role": "system", "content": SYSTEM_PROMPT}]
        for h in history_msgs:
            role = "user" if h["role"] == "user" else "assistant"
            llm_messages.append({"role": role, "content": h["content"]})
        
        # Try Groq (Primary: Llama 3.3 70B)
        if settings.GROQ_API_KEY:
            try:
                client = Groq(api_key=settings.GROQ_API_KEY)
                
                def attempt_groq(model_name):
                    return client.chat.completions.create(
                        model=model_name,
                        messages=llm_messages,
                        stream=True,
                        max_tokens=800,
                        timeout=30.0
                    )

                try:
                    # Primary
                    stream = attempt_groq("llama-3.3-70b-versatile")
                except Exception as e:
                    print(f"Primary Groq Error: {e}")
                    # Fallback
                    stream = attempt_groq("deepseek-r1-distill-llama-70b")

                for chunk in stream:
                    content = chunk.choices[0].delta.content
                    if content:
                        full_response += content
                        yield f"data: {json.dumps({'content': content, 'conversation_id': conv_id, 'emotion': emotion})}\n\n"
                        await asyncio.sleep(0.01)

            except Exception as e:
                print(f"Groq Fallback Error: {e}")

        # Final Fallback to Gemini if Groq fails entirely
        if not full_response and settings.GEMINI_API_KEY:
            try:
                genai.configure(api_key=settings.GEMINI_API_KEY)
                model = genai.GenerativeModel(
                    model_name="gemini-1.5-flash",
                    system_instruction=SYSTEM_PROMPT
                )
                
                chat_history = []
                for h in history_msgs[:-1]:
                    chat_history.append({
                        "role": "user" if h["role"] == "user" else "model",
                        "parts": [h["content"]]
                    })
                
                chat = model.start_chat(history=chat_history)
                response = chat.send_message(msg.content, stream=True)
                
                for chunk in response:
                    if chunk.text:
                        full_response += chunk.text
                        yield f"data: {json.dumps({'content': chunk.text, 'conversation_id': conv_id, 'emotion': emotion})}\n\n"
            except Exception as e:
                print(f"Gemini Emergency Fallback Error: {e}")

        # Last resort text
        if not full_response:
            fallback = "I'm here for you. Can you tell me more about that?"
            full_response = fallback
            yield f"data: {json.dumps({'content': fallback, 'conversation_id': conv_id, 'emotion': emotion})}\n\n"

        # Save AI Response to DB
        await db_insert("messages", {
            "id": ai_msg_id,
            "conversation_id": conv_id,
            "role": "assistant",
            "content": full_response,
            "created_at": datetime.utcnow().isoformat(),
            "metadata": {"emotion_detected": emotion, "model_used": "groq"}
        })

    return StreamingResponse(generate_response(), media_type="text/event-stream")
