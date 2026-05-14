import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import {
  Sparkles,
  Flame,
  Trophy,
  ArrowRight,
  Wind,
  Music,
  Droplets,
  Heart,
  Brain,
} from "lucide-react";
import { AreaChart, Area, XAxis, ResponsiveContainer, Tooltip } from "recharts";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { api } from "@/lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

export const Route = createFileRoute("/dashboard/")({
  component: Overview,
});

const moods = [
  { e: "😊", label: "Happy", color: "var(--mint)", score: 9 },
  { e: "😐", label: "Okay", color: "var(--sky)", score: 6 },
  { e: "😔", label: "Sad", color: "var(--lavender)", score: 4 },
  { e: "😫", label: "Stressed", color: "var(--rose)", score: 3 },
  { e: "😡", label: "Angry", color: "var(--rose)", score: 2 },
];

function Overview() {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [intensity, setIntensity] = useState([6]);
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  // Queries
  const { data: user } = useQuery({ queryKey: ["user"], queryFn: () => api.auth.getMe() });
  const { data: overview } = useQuery({ queryKey: ["analytics_overview"], queryFn: () => api.analytics.getOverview() });
  const { data: trends = [] } = useQuery({ queryKey: ["analytics_trends"], queryFn: () => api.analytics.getTrends(7) });
  const { data: insights = [] } = useQuery({ queryKey: ["analytics_insights"], queryFn: () => api.analytics.getInsights() });
  const { data: recommendations = [] } = useQuery({ queryKey: ["daily_recommendations"], queryFn: () => api.recommendations.getDaily() });

  // Mutation
  const logMoodMutation = useMutation({
    mutationFn: (data: any) => api.mood.log(data),
    onSuccess: () => {
      toast.success("Mood logged. Thank you for checking in.");
      queryClient.invalidateQueries({ queryKey: ["analytics_overview"] });
      queryClient.invalidateQueries({ queryKey: ["analytics_trends"] });
    },
    onError: () => toast.error("Failed to log mood")
  });

  function handleLogMood() {
    const moodObj = moods.find(m => m.label === selectedMood);
    if (!moodObj) return;
    
    logMoodMutation.mutate({
      score: moodObj.score,
      label: selectedMood,
      note: `Feeling ${selectedMood} with intensity ${intensity[0]}`
    });
  }

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t("dashboard.greeting", { time: "morning" });
    if (hour < 17) return t("dashboard.greeting", { time: "afternoon" });
    return t("dashboard.greeting", { time: "evening" });
  };

  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="space-y-4">
      {/* Welcome */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong relative overflow-hidden rounded-3xl p-6 md:p-8"
      >
        <div className="absolute -inset-10 -z-10 gradient-primary opacity-15 blur-3xl" />
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-sm text-muted-foreground">{t("dashboard.today_is", { date: today })}</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">
              {getGreeting()} <span className="gradient-text">{user?.name || "there"}</span>
            </h1>
            <p className="mt-3 max-w-md text-sm text-muted-foreground">
              "You don't have to be positive all the time. It's perfectly okay to feel sad, angry,
              or scared." — Lori Deschene
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Pill icon={<Flame className="h-3.5 w-3.5 text-rose" />}>{t("dashboard.streak", { count: overview?.streak || 0 })}</Pill>
              <Pill icon={<Sparkles className="h-3.5 w-3.5 text-primary" />}>{t("dashboard.calm_score", { count: overview?.calm_score || 0 })}</Pill>
              <Pill icon={<Trophy className="h-3.5 w-3.5 text-mint" />}>{t("dashboard.journals", { count: overview?.journal_count || 0 })}</Pill>
            </div>
          </div>
          <div className="glass flex w-full max-w-sm items-center gap-4 rounded-2xl p-4 md:w-auto">
            <div className="relative h-14 w-14 shrink-0 rounded-2xl gradient-primary shadow-glow">
              <div className="absolute inset-0 animate-pulse-soft rounded-2xl bg-white/20" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{t("dashboard.your_companion")}</p>
              <p className="truncate text-sm font-medium">
                "{t("dashboard.breaths_together")}"
              </p>
              <Button size="sm" variant="link" asChild className="-ml-3 mt-1 text-primary">
                <a href="/dashboard/chat">{t("dashboard.talk_now")} <ArrowRight className="ml-1 h-3 w-3" /></a>
              </Button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Mood tracker */}
      <section className="grid gap-4 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass rounded-3xl p-6 lg:col-span-2"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">{t("dashboard.how_feeling")}</h2>
            <span className="text-xs text-muted-foreground">Real-time tracking</span>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            {moods.map((m) => {
              const active = selectedMood === m.label;
              return (
                <button
                  key={m.label}
                  onClick={() => setSelectedMood(m.label)}
                  className={`group relative flex flex-col items-center justify-center rounded-2xl p-4 transition-all ${active ? "scale-105 shadow-elegant" : "hover:-translate-y-0.5"}`}
                  style={{
                    background: active
                      ? `color-mix(in oklab, ${m.color} 50%, transparent)`
                      : "var(--secondary)",
                  }}
                >
                  <span className="text-3xl">{m.e}</span>
                  <span className="mt-1.5 text-xs font-medium">{t(`moods.${m.label.toLowerCase()}`)}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
              <span>{t("dashboard.intensity")}</span>
              <span className="font-medium text-foreground">{intensity[0]}/10</span>
            </div>
            <Slider value={intensity} onValueChange={setIntensity} max={10} step={1} />
          </div>
          {selectedMood && (
             <Button onClick={handleLogMood} disabled={logMoodMutation.isPending} className="mt-6 w-full rounded-2xl gradient-primary">
                {logMoodMutation.isPending ? "Logging..." : t("dashboard.save_mood")}
             </Button>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-3xl p-6"
        >
          <p className="text-xs text-muted-foreground">{t("dashboard.mood_trends")}</p>
          <p className="mt-1 text-2xl font-semibold">
            {overview?.mood_trend === "up" ? t("dashboard.improving_consistency") : t("dashboard.stable_patterns")}
          </p>
          <div className="mt-3 h-32">
            {trends.length > 0 ? (
              <ResponsiveContainer>
                <AreaChart data={trends}>
                  <defs>
                    <linearGradient id="ov" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area dataKey="score" stroke="var(--primary)" strokeWidth={2.5} fill="url(#ov)" />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                 {t("dashboard.log_mood_trends")}
              </div>
            )}
          </div>
        </motion.div>
      </section>

      {/* Wellness tips + insights */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="glass rounded-3xl p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">{t("dashboard.suggestions")}</h2>
            <Button size="sm" variant="ghost" onClick={() => queryClient.invalidateQueries({ queryKey: ["daily_recommendations"] })}>
              {t("dashboard.refresh")}
            </Button>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(recommendations.length > 0 ? recommendations : [
               { title: "Box Breathing", description: "4-4-4-4 pattern", duration: "4 min", icon: "🌬️", color: "var(--sky)" },
               { title: "Stay Hydrated", description: "Sip warm water", duration: "now", icon: "💧", color: "var(--teal)" },
               { title: "Mindful Music", description: "Lo-fi piano", duration: "20 min", icon: "🎵", color: "var(--lavender)" }
            ]).map((t: any) => (
              <motion.div
                key={t.title}
                whileHover={{ y: -2 }}
                className="rounded-2xl border border-border bg-background/40 p-4 transition-shadow hover:shadow-elegant"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xl"
                  >
                    {t.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{t.title}</p>
                    <p className="text-xs text-muted-foreground">{t.duration}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="glass rounded-3xl p-6">
          <p className="text-xs text-muted-foreground">{t("dashboard.ai_insight")}</p>
          <p className="mt-1 font-display text-xl">"{insights[0]?.text || "Your patterns are forming."}"</p>
          <p className="mt-3 text-sm text-muted-foreground">
            {t("dashboard.recent_patterns", { count: insights.length })}
          </p>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Stat label="Calm score" value={overview?.calm_score || 0} delta="+12" />
            <Stat label="Journals" value={overview?.journal_count || 0} delta="+3" />
            <Stat label="Chat sessions" value={overview?.chat_sessions || 0} delta="+5" />
            <Stat label="Avg Mood" value={overview?.avg_mood || 0} delta="↑" />
          </div>
        </div>
      </section>
    </div>
  );
}

function Pill({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/50 px-3 py-1 text-xs">
      {icon}
      {children}
    </span>
  );
}

function Stat({ label, value, delta }: { label: string; value: any; delta: string }) {
  return (
    <div className="rounded-xl border border-border bg-background/40 p-3">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="text-lg font-semibold">{value}</span>
        <span className="text-[11px] text-mint">{delta}</span>
      </div>
    </div>
  );
}
