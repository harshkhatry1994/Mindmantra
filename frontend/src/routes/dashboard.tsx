import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — MindMitra" },
      { name: "description", content: "Your calm command center: mood, chat, journal, analytics." },
    ],
  }),
  component: DashboardShell,
});
