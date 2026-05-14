import uuid
import json
from datetime import datetime
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from app.auth import get_current_user
from app.database import db_insert
from app.config import get_settings
import google.generativeai as genai

router = APIRouter(prefix="/voice", tags=["voice"])

@router.post("/transcript")
async def transcribe_voice(
    file: UploadFile = File(...), 
    user: dict = Depends(get_current_user)
):
    """Transcribe audio file using OpenAI Whisper and save as journal entry."""
    settings = get_settings()
    if not settings.OPENAI_API_KEY:
        raise HTTPException(status_code=501, detail="OpenAI API key not configured")

    try:
        # Read file content
        content = await file.read()
        
        # In a real production app, you might save to temp file first
        # But OpenAI's client can take a file-like object
        from io import BytesIO
        audio_file = BytesIO(content)
        audio_file.name = file.filename # Whisper needs a filename/extension

        import openai
        client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)
        transcript = client.audio.transcriptions.create(
            model="whisper-1", 
            file=audio_file
        )
        
        text = transcript.text
        
        # Analyze emotion using Gemini if key is available
        analysis = {"tone": "Reflective", "intensity": 5, "summary": "Voice entry recorded."}
        if settings.GEMINI_API_KEY:
            try:
                genai.configure(api_key=settings.GEMINI_API_KEY)
                model = genai.GenerativeModel("gemini-1.5-flash")
                prompt = f"Analyze the emotional tone of this transcript. Return JSON only: {{\"tone\": \"...\", \"intensity\": 1-10, \"summary\": \"...\"}}\n\nTranscript: {text}"
                resp = model.generate_content(prompt)
                # Extract JSON from response
                text_resp = resp.text.strip()
                if "```json" in text_resp:
                    text_resp = text_resp.split("```json")[1].split("```")[0].strip()
                elif "```" in text_resp:
                    text_resp = text_resp.split("```")[1].split("```")[0].strip()
                analysis = json.loads(text_resp)
            except Exception as e:
                print(f"Gemini Analysis Error: {e}")

        # Save to journals collection as a "voice" type
        journal_entry = {
            "id": str(uuid.uuid4()),
            "user_id": user["id"],
            "type": "voice",
            "content": text,
            "tone": analysis.get("tone"),
            "intensity": analysis.get("intensity"),
            "summary": analysis.get("summary"),
            "created_at": datetime.utcnow().isoformat()
        }
        await db_insert("journals", journal_entry)
        
        return journal_entry

    except Exception as e:
        print(f"Voice Transcription Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
