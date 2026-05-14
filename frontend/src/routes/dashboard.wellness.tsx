import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Flame, Trophy, Sparkles, Heart, Calendar, CheckCircle2, Lock, Download, FileText } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Droplets, Wind, Moon as MoonIcon, Timer } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

export const Route = createFileRoute("/dashboard/wellness")({
  component: Wellness,
});

const badgesList = [
  { name: "First Light", desc: "Your first check-in", icon: Sparkles, color: "var(--lavender)", requirement: 1 },
  { name: "Steady Heart", desc: "7-day streak", icon: Heart, color: "var(--rose)", requirement: 7 },
  { name: "Quiet Quill", desc: "10 journal entries", icon: Trophy, color: "var(--teal)", requirement: 10 },
  { name: "Deep Listener", desc: "30 days with Mira", icon: Sparkles, color: "var(--sky)", requirement: 30 },
  { name: "Inner Compass", desc: "60-day streak", icon: Flame, color: "var(--mint)", requirement: 60 },
];

function Wellness() {
  const queryClient = useQueryClient();
  const { data: overview } = useQuery({ queryKey: ["analytics_overview"], queryFn: () => api.analytics.getOverview() });
  const { data: todayWellness } = useQuery({ queryKey: ["wellness_today"], queryFn: () => api.wellness.getToday() });
  const { data: report } = useQuery({ queryKey: ["weekly_report"], queryFn: () => api.mood.getWeekly() }); 
  const { t } = useTranslation();

  const logWellnessMutation = useMutation({
    mutationFn: (data: any) => api.wellness.log(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wellness_today"] });
      toast.success("Progress saved!");
    }
  });

  const generateReportMutation = useMutation({
    mutationFn: () => fetch("http://localhost:8000/reports/generate", {
       method: "POST",
       headers: { "Authorization": `Bearer ${localStorage.getItem("mindmintra_token")}` }
    }).then(res => res.json()),
    onSuccess: (data: any) => {
      toast.success("New wellness report generated!");
      queryClient.setQueryData(["active_report"], data);
    }
  });

  async function downloadPdf(reportId: string) {
    try {
      const response = await fetch(`http://localhost:8000/reports/${reportId}/pdf`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("mindmintra_token")}` }
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mindmintra-report.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error("Failed to download PDF");
    }
  }

  const streak = overview?.streak || 0;
  const journals = overview?.journal_count || 0;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Current streak", value: `${streak} days`, icon: Flame, tone: "var(--rose)" },
          { label: "Calm score", value: overview?.calm_score || 0, icon: Sparkles, tone: "var(--lavender)" },
          { label: "Badges earned", value: `${badgesList.filter(b => (b.name === "Steady Heart" ? streak >= 7 : b.name === "Quiet Quill" ? journals >= 10 : streak >= 1)).length} / 8`, icon: Trophy, tone: "var(--mint)" },
        ].map((s) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass rounded-3xl p-6"
          >
            <div className="flex items-center gap-3">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-2xl"
                style={{ background: `color-mix(in oklab, ${s.tone} 40%, transparent)` }}
              >
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="font-display text-2xl font-semibold">{s.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="glass rounded-3xl p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-2">
             <h2 className="text-lg font-semibold">Weekly Wellness Report</h2>
             <Button 
               size="sm" 
               className="rounded-full gradient-primary" 
               onClick={() => generateReportMutation.mutate()}
               disabled={generateReportMutation.isPending}
             >
                <FileText className="mr-2 h-4 w-4" /> {generateReportMutation.isPending ? "Generating..." : "Generate New Report"}
             </Button>
          </div>
          
          <div className="rounded-2xl border border-border bg-background/40 p-6">
             <div className="flex items-start justify-between">
                <div className="space-y-1">
                   <p className="text-sm font-medium">Emotional Progress Summary</p>
                   <p className="text-xs text-muted-foreground">Generated weekly based on your moods and journals.</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => toast.info("No report generated yet. Click generate above.")}>
                   <Download className="mr-2 h-4 w-4" /> Download PDF
                </Button>
             </div>
             <div className="mt-6 border-t border-border pt-6">
                <p className="text-sm leading-relaxed text-muted-foreground italic">
                   "Consistency is the foundation of growth. Your habit of checking in with yourself is already building a more resilient emotional baseline. This week, we'll focus on deepening your reflections."
                </p>
             </div>
          </div>

          <div className="mt-8 flex items-center justify-between">
            <p className="font-medium">Achievement badges</p>
            <span className="text-xs text-muted-foreground">Progressive milestones</span>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {badgesList.map((b) => {
              const unlocked = (b.name === "First Light" && streak >= 1) || 
                               (b.name === "Steady Heart" && streak >= 7) || 
                               (b.name === "Quiet Quill" && journals >= 10);
              return (
                <motion.div
                  key={b.name}
                  whileHover={{ y: -3 }}
                  className={`relative flex flex-col items-center rounded-2xl border border-border p-4 text-center ${unlocked ? "bg-background/60 shadow-elegant" : "bg-background/20 opacity-60"}`}
                >
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-full"
                    style={{ background: `color-mix(in oklab, ${b.color} 50%, transparent)` }}
                  >
                    {unlocked ? (
                      <b.icon className="h-6 w-6" />
                    ) : (
                      <Lock className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                  <p className="mt-3 text-sm font-medium">{b.name}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{b.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="glass rounded-3xl p-6">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            <p className="font-medium">This week's consistency</p>
          </div>
          <div className="mt-5 space-y-3">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => (
              <div
                key={d}
                className="flex items-center justify-between rounded-xl border border-border bg-background/40 px-4 py-2.5 text-sm"
              >
                <span>{d}</span>
                {streak > (6-i) ? (
                  <CheckCircle2 className="h-4 w-4 text-mint" />
                ) : (
                  <span className="h-4 w-4 rounded-full border border-border" />
                )}
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            {streak < 7 ? `${7 - streak} more check-ins to unlock Steady Heart.` : "You're on a roll! Keep it up."}
          </p>
          </div>
      </div>

      {/* Interactive Trackers */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="glass rounded-3xl p-5 text-center">
          <Droplets className="mx-auto h-6 w-6 text-sky" />
          <p className="mt-2 text-sm font-medium">{t("wellness.water")}</p>
          <p className="text-2xl font-bold">{todayWellness?.water || 0} / 8 <span className="text-xs text-muted-foreground font-normal">{t("wellness.glasses")}</span></p>
          <Button 
            size="sm" 
            variant="ghost" 
            className="mt-3 w-full rounded-xl bg-sky/10 text-sky hover:bg-sky/20"
            onClick={() => logWellnessMutation.mutate({ type: "water", value: 1 })}
          >
            {t("wellness.add_glass")}
          </Button>
        </div>

        <div className="glass rounded-3xl p-5 text-center">
          <Timer className="mx-auto h-6 w-6 text-lavender" />
          <p className="mt-2 text-sm font-medium">{t("wellness.meditation")}</p>
          <p className="text-2xl font-bold">{todayWellness?.meditation || 0} <span className="text-xs text-muted-foreground font-normal">{t("wellness.min")}</span></p>
          <Button 
            size="sm" 
            variant="ghost" 
            className="mt-3 w-full rounded-xl bg-lavender/10 text-lavender hover:bg-lavender/20"
            onClick={() => logWellnessMutation.mutate({ type: "meditation", value: 10 })}
          >
            {t("wellness.add_10min")}
          </Button>
        </div>

        <div className="glass rounded-3xl p-5 text-center">
          <Wind className="mx-auto h-6 w-6 text-mint" />
          <p className="mt-2 text-sm font-medium">{t("wellness.breathing")}</p>
          <p className="text-2xl font-bold">{todayWellness?.breathing || 0} <span className="text-xs text-muted-foreground font-normal">{t("wellness.sessions")}</span></p>
          <Button 
            size="sm" 
            variant="ghost" 
            className="mt-3 w-full rounded-xl bg-mint/10 text-mint hover:bg-mint/20"
            onClick={() => logWellnessMutation.mutate({ type: "breathing", value: 1 })}
          >
            {t("wellness.start_session")}
          </Button>
        </div>

        <div className="glass rounded-3xl p-5 text-center">
          <MoonIcon className="mx-auto h-6 w-6 text-primary" />
          <p className="mt-2 text-sm font-medium">{t("wellness.sleep")}</p>
          <p className="text-2xl font-bold">{todayWellness?.sleep || 0} <span className="text-xs text-muted-foreground font-normal">{t("wellness.hours")}</span></p>
          <Button 
            size="sm" 
            variant="ghost" 
            className="mt-3 w-full rounded-xl bg-primary/10 text-primary hover:bg-primary/20"
            onClick={() => {
              const hours = prompt("How many hours did you sleep?");
              if (hours) logWellnessMutation.mutate({ type: "sleep", value: parseInt(hours) });
            }}
          >
            {t("wellness.log_sleep")}
          </Button>
        </div>
      </div>
    </div>
  );
}
