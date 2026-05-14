# 🌿 MindMantra — AI Mental Wellness Companion

MindMantra is a premium, AI-powered mental wellness platform designed to provide empathetic, safe, and non-diagnostic support. Built with a modern glassmorphic UI and a robust FastAPI backend, it offers a sanctuary for mood tracking, smart journaling, and real-time emotional support.

## ✨ Features

- **🧠 Empathetic AI Chat**: Real-time conversation with an AI designed for emotional intelligence and crisis detection.
- **📊 Emotional Analytics**: Visualized mood trends and sentiment analysis over time.
- **✍️ Smart Journaling**: AI-enhanced journaling with voice-to-text capabilities and automatic summary generation.
- **🎭 Mood Tracking**: Quick and intuitive mood logging with contextual tags.
- **🧘 Wellness Exercises**: Personalized recommendations for meditation, breathing, and mental health activities.
- **📱 Responsive Design**: A high-fidelity, mobile-first experience with smooth animations and glassmorphic aesthetics.
- **🌐 Localization**: Multilingual support for a global user base.

## 🚀 Tech Stack

### Frontend
- **Framework**: [TanStack Start](https://tanstack.com/start) (React 19 + Vite)
- **Styling**: Tailwind CSS 4.0 + Framer Motion
- **State Management**: TanStack Query (React Query)
- **Routing**: TanStack Router
- **UI Components**: Radix UI + Lucide Icons
- **Animations**: Framer Motion for fluid transitions

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python 3.10+)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT-based secure authentication
- **AI Integration**: OpenAI/Groq for emotional intelligence
- **Rate Limiting**: Slowapi for API protection

## 🛠️ Getting Started

### Prerequisites
- Node.js 20+
- Python 3.10+
- Supabase account (or local PostgreSQL)

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure environment variables in `.env`:
   ```env
   SUPABASE_URL=your_supabase_url
   SUPABASE_KEY=your_supabase_key
   OPENAI_API_KEY=your_openai_key
   ```
5. Run the server:
   ```bash
   uvicorn main:app --reload
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables (if any) in `.env`.
4. Start the development server:
   ```bash
   npm run dev
   ```

## 🔒 Security & Privacy
MindMantra is built with privacy in mind. We use secure JWT tokens for authentication and ensure that sensitive emotional data is handled with care. The AI is programmed with safety guards to detect crises and provide helpful resources.

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

---
Built with ❤️ for mental well-being.
