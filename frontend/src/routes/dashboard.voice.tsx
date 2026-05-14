import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Mic, Square, Play, Trash2, Save } from "lucide-react";
import { api } from "@/lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

export const Route = createFileRoute("/dashboard/voice")({
  component: VoicePage,
});

function VoicePage() {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<any>(null);
  const [liveTranscript, setLiveTranscript] = useState("");
  const audioChunksRef = useRef<Blob[]>([]);
  const queryClient = useQueryClient();
  const { i18n } = useTranslation();

  const { data: entries = [] } = useQuery({
    queryKey: ["journal_entries"],
    queryFn: () => api.journal.getEntries(),
    select: (data: any[]) => data.filter((e: any) => e.type === "voice")
  });

  const transcribeMutation = useMutation({
    mutationFn: (file: File) => api.voice.transcribe(file),
    onSuccess: () => {
      toast.success("Voice entry processed and saved.");
      queryClient.invalidateQueries({ queryKey: ["journal_entries"] });
    },
    onError: () => toast.error("Failed to process voice entry")
  });

  useEffect(() => {
    if (recording) {
      timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    } else {
      if (timerRef.current) window.clearInterval(timerRef.current);
      setSeconds(0);
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [recording]);

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const file = new File([audioBlob], "voice-entry.wav", { type: 'audio/wav' });
        transcribeMutation.mutate(file);
        
        // Stop all tracks in stream
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      
      // Start Speech Recognition
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = i18n.language === "hi" ? "hi-IN" : "en-US";
        
        recognition.onresult = (event: any) => {
          let interim = "";
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              setLiveTranscript(prev => prev + " " + event.results[i][0].transcript);
            } else {
              interim += event.results[i][0].transcript;
            }
          }
        };
        
        recognition.start();
        recognitionRef.current = recognition;
      }

      setRecording(true);
    } catch (err) {
      console.error("Recording error:", err);
      toast.error("Could not access microphone");
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setRecording(false);
    }
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong relative overflow-hidden rounded-3xl p-10 text-center"
      >
        <div className="absolute -inset-10 -z-10 gradient-primary opacity-15 blur-3xl" />
        <h1 className="text-2xl font-semibold tracking-tight">Speak it out</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          When words won't sit still on a page, let them flow. We'll transcribe and reflect quietly.
        </p>

        <div className="relative mx-auto mt-10 h-40 w-40">
          <motion.div
            animate={recording ? { scale: [1, 1.15, 1] } : { scale: 1 }}
            transition={{ repeat: Infinity, duration: 1.6 }}
            className="absolute inset-0 rounded-full gradient-primary opacity-40 blur-xl"
          />
          <button
            onClick={recording ? stopRecording : startRecording}
            disabled={transcribeMutation.isPending}
            className="relative flex h-40 w-40 items-center justify-center rounded-full gradient-primary text-primary-foreground shadow-glow transition hover:scale-105 disabled:opacity-50"
          >
            {transcribeMutation.isPending ? (
               <div className="h-10 w-10 animate-spin rounded-full border-4 border-white border-t-transparent" />
            ) : recording ? (
              <Square className="h-10 w-10 fill-current" />
            ) : (
              <Mic className="h-12 w-12" />
            )}
          </button>
        </div>

        <p className="mt-6 font-display text-3xl tabular-nums">
          {mm}:{ss}
        </p>
        <p className="text-xs text-muted-foreground">
          {transcribeMutation.isPending ? "Analyzing your voice..." : recording ? "Listening softly…" : "Tap to begin"}
        </p>

        {/* Waveform */}
        <div className="mx-auto mt-8 flex h-20 max-w-xl items-end justify-center gap-1">
          {Array.from({ length: 64 }).map((_, i) => {
            const h = recording
              ? 8 + Math.abs(Math.sin(Date.now() / 200 + i)) * 60
              : 6 + Math.abs(Math.sin(i * 0.5)) * 30;
            return (
              <motion.span
                key={i}
                animate={recording ? { height: [h, 12 + Math.random() * 70, h] } : { height: h }}
                transition={{ repeat: recording ? Infinity : 0, duration: 0.8 + (i % 5) * 0.1 }}
                className="w-1 rounded-full gradient-primary"
                style={{ height: h }}
              />
            );
          })}
        </div>
        {/* Live Transcript Display */}
        {(recording || liveTranscript) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mx-auto mt-6 max-w-lg rounded-2xl bg-background/30 p-4 text-sm"
          >
            <p className="text-muted-foreground italic">
              {liveTranscript || "Listening..."}
            </p>
          </motion.div>
        )}
      </motion.div>

      <div className="glass rounded-3xl p-6">
        <div className="flex items-center justify-between">
          <p className="font-medium">Voice journal history</p>
          <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] uppercase tracking-wide">
            {entries.length} entries
          </span>
        </div>
        <ul className="mt-4 space-y-3">
          {entries.length === 0 && <p className="text-xs text-muted-foreground italic text-center py-4">Your spoken reflections will appear here.</p>}
          {entries.map((h: any, i: number) => (
            <li
              key={h.id}
              className="flex items-center gap-4 rounded-2xl border border-border bg-background/40 p-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full gradient-primary text-primary-foreground">
                <Play className="h-4 w-4 fill-current" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{new Date(h.created_at).toLocaleString()}</p>
                  <span className="text-xs text-muted-foreground">{h.tone || "Emotional"}</span>
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{h.content}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
