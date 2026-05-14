import { Link, Outlet, useLocation } from "@tanstack/react-router";
import {
  Home,
  MessageCircleHeart,
  BookHeart,
  BarChart3,
  Sparkles,
  Mic,
  Settings,
  Trophy,
  Bell,
} from "lucide-react";
import { useTheme } from "@/lib/theme";
import { Moon, Sun, Globe } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Logo } from "@/components/site/Logo";

const getItems = (t: any) => [
  { to: "/dashboard", label: t("sidebar.overview"), icon: Home, exact: true },
  { to: "/dashboard/chat", label: t("sidebar.ai_companion"), icon: MessageCircleHeart },
  { to: "/dashboard/journal", label: t("sidebar.journal"), icon: BookHeart },
  { to: "/dashboard/analytics", label: t("sidebar.analytics"), icon: BarChart3 },
  { to: "/dashboard/timeline", label: t("sidebar.timeline"), icon: Sparkles },
  { to: "/dashboard/voice", label: t("sidebar.voice_journal"), icon: Mic },
  { to: "/dashboard/wellness", label: t("sidebar.wellness"), icon: Trophy },
];

export function DashboardShell() {
  const { theme, toggle } = useTheme();
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const loc = useLocation();
  const items = getItems(t);

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    toast.success(lng === "hi" ? "भाषा बदली गई" : "Language changed");
  };
  return (
    <div className="min-h-screen px-3 py-3 md:px-5 md:py-5">
      <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[260px_1fr]">
        <aside className="lg:sticky lg:top-5 lg:h-[calc(100vh-2.5rem)]">
          <div className="glass flex h-full flex-col rounded-3xl p-5">
            <Logo />
            <nav className="mt-8 space-y-1">
              {items.map((it) => {
                const active = it.exact ? loc.pathname === it.to : loc.pathname.startsWith(it.to);
                return (
                  <Link
                    key={it.to}
                    to={it.to}
                    className={`group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition-colors ${active ? "bg-secondary text-foreground shadow-sm" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"}`}
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg ${active ? "gradient-primary text-primary-foreground" : "bg-background/60"}`}
                    >
                      <it.icon className="h-3.5 w-3.5" />
                    </span>
                    {it.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto space-y-3">
              <Link
                to="/settings"
                className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <Settings className="h-4 w-4" /> {t("sidebar.settings")}
              </Link>
              <div className="glass rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-9 w-9 rounded-full gradient-primary flex items-center justify-center text-[10px] font-bold text-white uppercase">
                      {user?.name?.[0] || "U"}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium leading-none">{user?.name || "User"}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground truncate">Streak · 0 days 🔥</p>
                    </div>
                  </div>
                  <button
                    onClick={toggle}
                    aria-label="Toggle theme"
                    className="rounded-full p-2 hover:bg-secondary"
                  >
                    {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <main className="min-w-0">
          <div className="mb-4 flex items-center justify-between">
            <div className="glass flex items-center gap-2 rounded-full px-4 py-2 text-xs">
              <Bell className="h-3.5 w-3.5 text-primary" />
              Gentle reminder · Time for your evening reflection
            </div>
            <div className="flex items-center gap-2 glass rounded-full px-2 py-1">
               <Globe className="h-3 w-3 text-muted-foreground ml-1" />
               <select 
                 value={i18n.language} 
                 onChange={(e) => changeLanguage(e.target.value)}
                 className="border-0 bg-transparent text-xs focus:ring-0 outline-none pr-4"
               >
                 <option value="en">English</option>
                 <option value="hi">हिन्दी</option>
               </select>
            </div>
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
