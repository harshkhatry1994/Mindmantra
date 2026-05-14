import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Sparkles, Heart, Wind, BookHeart, MessageCircle, Sun, Activity } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const Route = createFileRoute("/dashboard/timeline")({
  component: Timeline,
});

function Timeline() {
  const { data: moods = [] } = useQuery({ queryKey: ["mood_history"], queryFn: () => api.mood.getHistory(20) });
  const { data: journals = [] } = useQuery({ queryKey: ["journal_entries"], queryFn: () => api.journal.getEntries() });

  // Merge and sort events
  const events = [
    ...moods.map((m: any) => ({
      time: new Date(m.created_at).toLocaleString(),
      title: `${m.label} Mood logged`,
      desc: m.note || "You shared how you were feeling.",
      icon: Heart,
      tone: m.score >= 7 ? "var(--mint)" : m.score >= 5 ? "var(--sky)" : "var(--rose)",
      created_at: m.created_at
    })),
    ...(journals as any[]).map((j: any) => ({
      time: new Date(j.created_at).toLocaleString(),
      title: j.type === "voice" ? "Voice Reflection" : "Journal Entry",
      desc: j.summary || j.content.substring(0, 50) + "...",
      icon: j.type === "voice" ? Wind : BookHeart,
      tone: "var(--lavender)",
      created_at: j.created_at
    }))
  ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong rounded-3xl p-6"
      >
        <p className="text-xs text-muted-foreground">Emotional timeline</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">
          Your last active days, gently mapped
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          A living portrait of how your inner weather has shifted — woven from mood, journaling,
          conversations, and rhythm.
        </p>
      </motion.div>

      <div className="glass rounded-3xl p-6 md:p-10">
        <div className="relative pl-6 md:pl-10">
          <div className="absolute left-2 top-2 bottom-2 w-px bg-gradient-to-b from-primary/60 via-border to-transparent md:left-4" />
          <ul className="space-y-8">
            {events.length === 0 && <p className="text-center text-muted-foreground py-10">Start your journey to see your timeline here.</p>}
            {events.map((e, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="relative"
              >
                <span
                  className="absolute -left-[18px] top-1.5 flex h-7 w-7 items-center justify-center rounded-full md:-left-[26px]"
                  style={{ background: `color-mix(in oklab, ${e.tone} 50%, transparent)` }}
                >
                  <e.icon className="h-3.5 w-3.5" />
                </span>
                <div className="glass rounded-2xl p-5">
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    {e.time}
                  </p>
                  <p className="mt-1 text-base font-semibold">{e.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{e.desc}</p>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
