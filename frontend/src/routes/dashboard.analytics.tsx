import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Download, Sparkles, TrendingUp } from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  RadialBarChart,
  RadialBar,
} from "recharts";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useTranslation } from "react-i18next";

export const Route = createFileRoute("/dashboard/analytics")({
  component: Analytics,
});

function Analytics() {
  const { data: overview } = useQuery({ queryKey: ["analytics_overview"], queryFn: () => api.analytics.getOverview() });
  const { data: trends = [] } = useQuery({ queryKey: ["analytics_trends"], queryFn: () => api.analytics.getTrends(7) });
  const { data: heatmap = { weeks: [] } } = useQuery({ queryKey: ["analytics_heatmap"], queryFn: () => api.analytics.getHeatmap() });
  const { data: insights = [] } = useQuery({ queryKey: ["analytics_insights"], queryFn: () => api.analytics.getInsights() });
  const { data: reports = [] } = useQuery({ queryKey: ["weekly_report"], queryFn: () => api.mood.getWeekly() });
  const { t } = useTranslation();

  const score = [{ name: "score", value: overview?.calm_score || 0, fill: "var(--primary)" }];
  
  const distribution = reports.map((r: any) => ({ e: r.date, v: r.avg_score }));

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong flex flex-wrap items-end justify-between gap-4 rounded-3xl p-6"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("analytics.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("analytics.desc")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" className="rounded-full">
            {t("analytics.last_7_days")}
          </Button>
          <Button
            size="sm"
            className="rounded-full gradient-primary text-primary-foreground border-0"
          >
            <Download className="mr-1 h-3.5 w-3.5" /> {t("analytics.export_pdf")}
          </Button>
        </div>
      </motion.div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="glass rounded-3xl p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">{t("analytics.mood_over_time")}</p>
              <p className="mt-1 text-xl font-semibold">
                {overview?.mood_trend === "up" ? t("analytics.trending_up") : t("analytics.baseline")} <TrendingUp className="ml-1 inline h-4 w-4 text-mint" />
              </p>
            </div>
          </div>
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <AreaChart data={trends}>
                <defs>
                  <linearGradient id="a1" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="var(--primary)"
                  strokeWidth={2.5}
                  fill="url(#a1)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-3xl p-6">
          <p className="text-xs text-muted-foreground">Wellness score</p>
          <div className="relative mx-auto mt-2 h-48 w-full">
            <ResponsiveContainer>
              <RadialBarChart
                innerRadius="70%"
                outerRadius="100%"
                data={score}
                startAngle={220}
                endAngle={-40}
              >
                <RadialBar
                  dataKey="value"
                  background={{ fill: "var(--secondary)" } as object}
                  cornerRadius={20}
                />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="font-display text-4xl font-semibold">{overview?.calm_score || 0}</p>
              <p className="text-xs text-mint">{t("analytics.calm_level")}</p>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-3 text-center text-xs">
            <div>
              <p className="text-muted-foreground">Mood</p>
              <p className="font-medium">{overview?.avg_mood || 0}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Streak</p>
              <p className="font-medium">{overview?.streak || 0}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Journals</p>
              <p className="font-medium">{overview?.journal_count || 0}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="glass rounded-3xl p-6">
          <p className="text-xs text-muted-foreground">{t("analytics.emotional_heatmap")}</p>
          <div className="mt-4 grid grid-cols-7 gap-1.5">
            {heatmap.weeks.map((week: any) => 
               week.map((day: any, i: number) => (
                <div
                  key={day.date}
                  className="aspect-square rounded-md transition-transform hover:scale-110"
                  style={{
                    background: `color-mix(in oklab, var(--primary) ${Math.round((day.value / 10) * 85)}%, transparent)`,
                  }}
                />
              ))
            )}
          </div>
          <div className="mt-4 flex items-center justify-between text-[10px] text-muted-foreground">
            <span>{t("analytics.four_w_ago")}</span>
            <span>{t("analytics.this_week")}</span>
          </div>
        </div>

        <div className="glass rounded-3xl p-6">
          <p className="text-xs text-muted-foreground">{t("analytics.weekly_distribution")}</p>
          <div className="mt-4 h-48">
            <ResponsiveContainer>
              <BarChart data={distribution}>
                <XAxis
                  dataKey="e"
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
                <Bar dataKey="v" fill="var(--primary)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-3xl p-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <p className="text-sm font-medium">AI insights</p>
          </div>
          <ul className="mt-4 space-y-3 text-sm">
            {insights.map((insight: any) => (
              <Insight key={insight.id} tone="primary">{insight.text}</Insight>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Insight({
  tone,
  children,
}: {
  tone: "primary" | "teal" | "rose";
  children: React.ReactNode;
}) {
  const color =
    tone === "primary" ? "var(--primary)" : tone === "teal" ? "var(--teal)" : "var(--rose)";
  return (
    <li className="rounded-2xl border border-border bg-background/40 p-3">
      <span
        className="mr-2 inline-block h-2 w-2 rounded-full align-middle"
        style={{ background: color }}
      />
      {children}
    </li>
  );
}
