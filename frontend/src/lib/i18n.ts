import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

const resources = {
  en: {
    translation: {
      sidebar: {
        home: "Home",
        overview: "Overview",
        ai_companion: "AI Companion",
        journal: "Journal",
        analytics: "Analytics",
        timeline: "Timeline",
        voice_journal: "Voice Journal",
        wellness: "Wellness",
        settings: "Settings"
      },
      analytics: {
        title: "Your inner weather",
        desc: "Detailed emotional analytics & trends",
        mood_over_time: "Mood score over time",
        trending_up: "Trending upward",
        baseline: "Maintaining baseline",
        wellness_score: "Wellness score",
        calm_level: "Calm Level",
        emotional_heatmap: "Emotional heatmap",
        weekly_distribution: "Weekly Mood Distribution",
        export_pdf: "Export PDF",
        last_7_days: "Last 7 days",
        four_w_ago: "4w ago",
        this_week: "this week"
      },
      dashboard: {
        greeting: "Good {{time}},",
        today_is: "{{date}}",
        streak: "{{count}}-day streak",
        calm_score: "{{count}} calm score",
        journals: "{{count}} journals",
        how_feeling: "How are you feeling today?",
        save_mood: "Save Daily Mood",
        intensity: "Intensity",
        mood_trends: "Mood Trends",
        ai_insight: "AI Insight",
        suggestions: "Your gentle suggestions",
        refresh: "Refresh",
        talk_now: "Talk now",
        your_companion: "Your companion",
        breaths_together: "Want to take 4 mindful breaths together?",
        improving_consistency: "Improving Consistency",
        stable_patterns: "Stable Patterns",
        log_mood_trends: "Log mood to see trends",
        recent_patterns: "Based on your recent activity, we've identified {{count}} emotional patterns.",
      },
      journal: {
        title: "Tonight's pages",
        save_reflect: "Save & Reflect",
        reflecting: "Reflecting...",
        placeholder: "Begin wherever you are…",
        words: "words",
        ai_ready: "AI reflection ready when you save",
        last_entry: "AI reflection · last entry",
        no_entry: "Write an entry to receive personalized AI reflections and emotional insights.",
        past_entries: "Past entries",
        no_past: "No entries yet.",
        prompts: [
          "What softened your heart today?",
          "Name three things your body did for you today.",
          "What would your kindest friend say about how you handled today?",
          "What do you want to leave behind before sleep?"
        ]
      },
      moods: {
        happy: "Happy",
        okay: "Okay",
        sad: "Sad",
        stressed: "Stressed",
        angry: "Angry"
      },
      wellness: {
        water: "Water Intake",
        meditation: "Meditation",
        breathing: "Breathing",
        sleep: "Sleep Tracker",
        add_glass: "+ Add Glass",
        add_10min: "+ 10 Min",
        start_session: "Start Session",
        log_sleep: "Log Sleep",
        glasses: "glasses",
        min: "min",
        sessions: "sessions",
        hours: "hours"
      },
      chat: {
        title: "Mira · your companion",
        status: "always here",
        placeholder: "Type your thoughts here...",
        welcome: "How are you truly feeling today? I'm here to listen without judgment.",
        quick: {
          anxious: "I feel anxious",
          breathe: "Help me breathe",
          reflect: "Reflect on my day",
          ritual: "Suggest a ritual"
        },
        history: "Chat History",
        new_chat: "New Chat",
        hide_history: "Hide History",
        show_history: "Show History",
        thinking: "Thinking..."
      },
      auth: {
        welcome: "Welcome back",
        start_journey: "Start your journey",
        sign_in: "Sign in",
        create_account: "Create account"
      },
      settings: {
        profile: "Profile",
        display_name: "Display name",
        email: "Email",
        pronouns: "Pronouns",
        birthday: "Birthday",
        language: "Language",
        display_language: "Display language",
        language_desc: "Available in English and Hindi.",
        appearance: "Appearance",
        theme: "Theme",
        theme_desc: "Switch between light and dark modes.",
        light: "Light",
        dark: "Dark",
        notifications: "Notifications",
        daily_remind: "Daily check-in reminder",
        daily_desc: "A gentle nudge each evening.",
        weekly_report: "Weekly report",
        weekly_desc: "Sunday morning summary delivered to email.",
        privacy: "Privacy",
        encryption: "End-to-end encryption",
        encryption_desc: "Your journals are encrypted on your device.",
        anonymous: "Anonymous usage analytics",
        anonymous_desc: "Helps us improve. Never linked to identity.",
        your_data: "Your data",
        export: "Export all data",
        export_desc: "Download a JSON archive of journals, moods and chats.",
        download_zip: "Download .zip",
        delete_acc: "Delete account",
        delete_desc: "Permanently remove your data. This cannot be undone.",
        delete_btn: "Delete",
        make_home: "Make MindMitra feel like home.",
      }
    }
  },
  hi: {
    translation: {
      sidebar: {
        home: "होम",
        overview: "सारांश",
        ai_companion: "एआई साथी",
        journal: "पत्रिका",
        analytics: "एनालिटिक्स",
        timeline: "समय रेखा",
        voice_journal: "वॉयस जर्नल",
        wellness: "कल्याण",
        settings: "सेटिंग्स"
      },
      analytics: {
        title: "आपका आंतरिक मौसम",
        desc: "विस्तृत भावनात्मक विश्लेषण और रुझान",
        mood_over_time: "समय के साथ मूड स्कोर",
        trending_up: "ऊपर की ओर रुझान",
        baseline: "आधार रेखा बनाए रखना",
        wellness_score: "कल्याण स्कोर",
        calm_level: "शांत स्तर",
        emotional_heatmap: "भावनात्मक हीटमैप",
        weekly_distribution: "साप्ताहिक मूड वितरण",
        export_pdf: "पीडीएफ निर्यात करें",
        last_7_days: "पिछले 7 दिन",
        four_w_ago: "4 हफ्ते पहले",
        this_week: "इस हफ्ते"
      },
      dashboard: {
        greeting: "शुभ {{time}},",
        today_is: "{{date}}",
        streak: "{{count}}-दिन की लय",
        calm_score: "{{count}} शांत स्कोर",
        journals: "{{count}} पत्रिकाएं",
        how_feeling: "आज आप कैसा महसूस कर रहे हैं?",
        save_mood: "दैनिक मूड सहेजें",
        intensity: "तीव्रता",
        mood_trends: "मूड का रुझान",
        ai_insight: "एआई अंतर्दृष्टि",
        suggestions: "आपके लिए कोमल सुझाव",
        refresh: "ताज़ा करें",
        talk_now: "अभी बात करें",
        your_companion: "आपका साथी",
        breaths_together: "क्या आप एक साथ 4 सचेत सांसें लेना चाहते हैं?",
        improving_consistency: "निरंतरता में सुधार",
        stable_patterns: "स्थिर पैटर्न",
        log_mood_trends: "रुझान देखने के लिए मूड लॉग करें",
        recent_patterns: "आपकी हालिया गतिविधि के आधार पर, हमने {{count}} भावनात्मक पैटर्न की पहचान की है।",
      },
      journal: {
        title: "आज रात के पन्ने",
        save_reflect: "सहेजें और विचार करें",
        reflecting: "विचार कर रहे हैं...",
        placeholder: "आप जहाँ भी हों वहां से शुरू करें…",
        words: "शब्द",
        ai_ready: "सहेजने पर एआई प्रतिबिंब तैयार है",
        last_entry: "एआई प्रतिबिंब · पिछला प्रवेश",
        no_entry: "व्यक्तिगत एआई प्रतिबिंब और भावनात्मक अंतर्दृष्टि प्राप्त करने के लिए एक प्रविष्टि लिखें।",
        past_entries: "पिछली प्रविष्टियाँ",
        no_past: "अभी तक कोई प्रविष्टि नहीं है।",
        prompts: [
          "आज आपके दिल को किसने कोमल बनाया?",
          "उन तीन चीजों के नाम बताएं जो आपके शरीर ने आज आपके लिए कीं।",
          "आपका सबसे दयालु मित्र आज आपके द्वारा किए गए व्यवहार के बारे में क्या कहेगा?",
          "सोने से पहले आप क्या पीछे छोड़ना चाहते हैं?"
        ]
      },
      moods: {
        happy: "खुश",
        okay: "ठीक",
        sad: "उदास",
        stressed: "तनावपूर्ण",
        angry: "क्रोधित"
      },
      wellness: {
        water: "पानी का सेवन",
        meditation: "ध्यान",
        breathing: "साँस लेना",
        sleep: "नींद ट्रैकर",
        add_glass: "+ गिलास जोड़ें",
        add_10min: "+ 10 मिनट",
        start_session: "सत्र शुरू करें",
        log_sleep: "नींद लॉग करें",
        glasses: "गिलास",
        min: "मिनट",
        sessions: "सत्र",
        hours: "घंटे"
      },
      chat: {
        title: "मीरा · आपकी साथी",
        status: "हमेशा यहाँ",
        placeholder: "यहाँ अपने विचार टाइप करें...",
        welcome: "आज आप वास्तव में कैसा महसूस कर रहे हैं? मैं बिना किसी निर्णय के सुनने के लिए यहाँ हूँ।",
        quick: {
          anxious: "मुझे घबराहट महसूस हो रही है",
          breathe: "सांस लेने में मेरी मदद करें",
          reflect: "मेरे दिन पर विचार करें",
          ritual: "एक अनुष्ठान का सुझाव दें"
        },
        history: "चैट इतिहास",
        new_chat: "नया चैट",
        hide_history: "इतिहास छुपाएं",
        show_history: "इतिहास दिखाएं",
        thinking: "सोच रहे हैं..."
      },
      auth: {
        welcome: "वापसी पर स्वागत है",
        start_journey: "अपनी यात्रा शुरू करें",
        sign_in: "साइन इन करें",
        create_account: "खाता बनाएं"
      },
      settings: {
        profile: "प्रोफ़ाइल",
        display_name: "नाम",
        email: "ईमेल",
        pronouns: "सर्वनाम",
        birthday: "जन्मदिन",
        language: "भाषा",
        display_language: "भाषा चुनें",
        language_desc: "अंग्रेजी और हिंदी में उपलब्ध।",
        appearance: "दिखावट",
        theme: "थीम",
        theme_desc: "लाइट और डार्क मोड के बीच स्विच करें।",
        light: "लाइट",
        dark: "डार्क",
        notifications: "सूचनाएं",
        daily_remind: "दैनिक चेक-इन अनुस्मारक",
        daily_desc: "हर शाम एक कोमल याद।",
        weekly_report: "साप्ताहिक रिपोर्ट",
        weekly_desc: "रविवार की सुबह ईमेल पर सारांश।",
        privacy: "गोपनीयता",
        encryption: "एंड-टू-एंड एन्क्रिप्शन",
        encryption_desc: "आपकी पत्रिकाएं आपके डिवाइस पर एन्क्रिप्ट की गई हैं।",
        anonymous: "अनाम उपयोग विश्लेषण",
        anonymous_desc: "हमें सुधारने में मदद करता है। पहचान से कभी नहीं जुड़ा।",
        your_data: "आपका डेटा",
        export: "सारा डेटा निर्यात करें",
        export_desc: "पत्रिकाओं, मूड और चैट का एक JSON संग्रह डाउनलोड करें।",
        download_zip: "डाउनलोड .zip",
        delete_acc: "खाता हटाएँ",
        delete_desc: "अपना डेटा स्थायी रूप से हटा दें। इसे बदला नहीं जा सकता।",
        delete_btn: "हटाएं",
        make_home: "माइंडमित्रा को घर जैसा महसूस कराएं।",
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    },
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"]
    }
  });

export default i18n;
