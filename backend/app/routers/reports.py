"""Weekly AI Wellness Reports — generation, retrieval, PDF export."""
import uuid
import json
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from io import BytesIO

from app.auth import get_current_user
from app.database import db_insert, db_select, db_select_one, db_count
from app.config import get_settings

router = APIRouter(prefix="/reports", tags=["reports"])


async def _generate_report_data(user_id: str) -> dict:
    """Aggregate user data into a wellness report."""
    now = datetime.utcnow()
    week_start = (now - timedelta(days=7)).date().isoformat()
    week_end = now.date().isoformat()

    # Pull real data
    moods = await db_select("moods", {"user_id": user_id}, limit=50)
    journals = await db_select("journals", {"user_id": user_id}, limit=20)
    chat_count = await db_count("conversations", {"user_id": user_id})

    # Mood analytics
    week_moods = [m for m in moods if m.get("created_at", "") >= week_start]
    mood_scores = [m.get("score", 5) for m in week_moods]
    mood_avg = round(sum(mood_scores) / max(len(mood_scores), 1), 1)

    # Emotion tag aggregation from journals
    all_tags = []
    for j in journals:
        tags = j.get("tags", [])
        if isinstance(tags, list):
            all_tags.extend(tags)

    tag_counts = {}
    for t in all_tags:
        tag_counts[t] = tag_counts.get(t, 0) + 1
    top_emotions = sorted(tag_counts.items(), key=lambda x: -x[1])[:5]

    # AI insights
    insights = []
    if mood_avg >= 7:
        insights.append("Your emotional baseline is strong this week — you've maintained a calm, positive outlook.")
    elif mood_avg >= 5:
        insights.append("Your mood has been balanced this week. You're navigating challenges with resilience.")
    else:
        insights.append("This was a tougher week emotionally. Remember: low moments are temporary and valid.")

    if len(journals) >= 3:
        insights.append(f"You journaled {len(journals)} times this week. Regular reflection is your strongest emotional tool.")
    elif len(journals) > 0:
        insights.append("You started journaling this week — even one entry helps build self-awareness.")
    else:
        insights.append("Try writing a short journal entry tonight. Even 2 minutes of reflection can shift your mood.")

    if chat_count > 0:
        insights.append(f"You had {chat_count} conversations with your AI companion. Talking through feelings reduces their weight.")

    # Fallback summary
    settings = get_settings()
    summary = f"This week (May {week_start[-2:]}–{week_end[-2:]}), your average mood was {mood_avg}/10 across {len(week_moods)} check-ins. "
    if top_emotions:
        summary += f"Your dominant emotional themes were {', '.join(t[0] for t in top_emotions[:3])}. "
    summary += "Keep showing up for yourself — the patterns you're building matter."

    if settings.OPENAI_API_KEY:
        try:
            import openai
            client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)
            prompt = f"""Generate a warm, empathetic 3-sentence weekly wellness summary for a user.
Data: avg mood {mood_avg}/10, {len(week_moods)} mood logs, {len(journals)} journal entries, {chat_count} AI chats.
Top emotions: {', '.join(t[0] for t in top_emotions[:5]) if top_emotions else 'none detected'}.
Be encouraging but honest. Never diagnose. Keep it personal and warm."""
            resp = client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[{"role": "system", "content": "You are MindMintra, a gentle wellness companion."}, {"role": "user", "content": prompt}],
                max_tokens=150,
            )
            summary = resp.choices[0].message.content.strip()
        except Exception:
            pass

    return {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "week_start": week_start,
        "week_end": week_end,
        "summary": summary,
        "mood_avg": mood_avg,
        "journal_count": len(journals),
        "key_insights": insights,
        "created_at": now.isoformat(),
    }


@router.get("/weekly")
async def get_weekly_report(user: dict = Depends(get_current_user)):
    """Get the latest weekly report, or generate one if none exists."""
    reports = await db_select("wellness_reports", {"user_id": user["id"]}, limit=1)
    if reports:
        return reports[0]
    # Auto-generate
    data = await _generate_report_data(user["id"])
    return await db_insert("wellness_reports", data)


@router.post("/generate")
async def generate_report(user: dict = Depends(get_current_user)):
    """Force-generate a new weekly report."""
    data = await _generate_report_data(user["id"])
    return await db_insert("wellness_reports", data)


@router.get("/{report_id}/pdf")
async def download_report_pdf(report_id: str, user: dict = Depends(get_current_user)):
    """Generate and stream a PDF version of a wellness report."""
    report = await db_select_one("wellness_reports", {"id": report_id})
    if not report or report.get("user_id") != user["id"]:
        raise HTTPException(status_code=404, detail="Report not found")

    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.lib import colors
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import inch

        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=50, bottomMargin=50, leftMargin=50, rightMargin=50)
        styles = getSampleStyleSheet()

        # Custom styles
        title_style = ParagraphStyle("Title", parent=styles["Title"], fontSize=22, textColor=colors.HexColor("#7c3aed"), spaceAfter=8)
        subtitle_style = ParagraphStyle("Subtitle", parent=styles["Normal"], fontSize=11, textColor=colors.HexColor("#94a3b8"), spaceAfter=20)
        heading_style = ParagraphStyle("H2", parent=styles["Heading2"], fontSize=14, textColor=colors.HexColor("#8b5cf6"), spaceAfter=10, spaceBefore=20)
        body_style = ParagraphStyle("Body", parent=styles["Normal"], fontSize=11, leading=16, textColor=colors.HexColor("#334155"))
        insight_style = ParagraphStyle("Insight", parent=styles["Normal"], fontSize=10, leading=15, textColor=colors.HexColor("#475569"), leftIndent=12, bulletIndent=0)

        elements = []

        # Header
        elements.append(Paragraph("🧠 MindMintra Wellness Report", title_style))
        elements.append(Paragraph(f"Week of {report.get('week_start', '')} to {report.get('week_end', '')}", subtitle_style))

        # Summary
        elements.append(Paragraph("Summary", heading_style))
        elements.append(Paragraph(report.get("summary", "No summary available."), body_style))
        elements.append(Spacer(1, 12))

        # Stats table
        elements.append(Paragraph("Your Numbers", heading_style))
        stats_data = [
            ["Metric", "Value"],
            ["Average Mood", f"{report.get('mood_avg', 0)}/10"],
            ["Journal Entries", str(report.get('journal_count', 0))],
            ["Week", f"{report.get('week_start', '')} → {report.get('week_end', '')}"],
        ]
        t = Table(stats_data, colWidths=[3 * inch, 3 * inch])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#7c3aed")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTSIZE", (0, 0), (-1, -1), 10),
            ("BOTTOMPADDING", (0, 0), (-1, 0), 10),
            ("TOPPADDING", (0, 0), (-1, 0), 10),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f8fafc")]),
            ("LEFTPADDING", (0, 0), (-1, -1), 12),
            ("RIGHTPADDING", (0, 0), (-1, -1), 12),
        ]))
        elements.append(t)
        elements.append(Spacer(1, 12))

        # Insights
        elements.append(Paragraph("AI Insights", heading_style))
        for insight in report.get("key_insights", []):
            elements.append(Paragraph(f"• {insight}", insight_style))
            elements.append(Spacer(1, 4))

        # Footer
        elements.append(Spacer(1, 30))
        footer_style = ParagraphStyle("Footer", parent=styles["Normal"], fontSize=8, textColor=colors.HexColor("#94a3b8"), alignment=1)
        elements.append(Paragraph("Generated by MindMintra — Your AI Mental Wellness Companion", footer_style))
        elements.append(Paragraph("This report is not a medical document and should not replace professional care.", footer_style))

        doc.build(elements)
        buffer.seek(0)

        return StreamingResponse(
            buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename=mindmintra-report-{report.get('week_start', 'report')}.pdf"},
        )
    except Exception as e:
        print(f"PDF Generation Error: {e}")
        raise HTTPException(status_code=500, detail="PDF generation failed")
