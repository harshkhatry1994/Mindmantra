import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { Bell, Shield, Download, Palette, User, Globe, Trash2 } from "lucide-react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — MindMitra" },
      { name: "description", content: "Personalize your MindMitra experience." },
    ],
  }),
  component: Settings,
});

function Settings() {
  const { theme, toggle } = useTheme();
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const [notif, setNotif] = useState(true);
  const [privacy, setPrivacy] = useState(true);

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    toast.success(lng === "hi" ? "भाषा बदली गई" : "Language changed");
  };

  return (
    <main className="min-h-screen">
      <Nav />
      <div className="mx-auto mt-10 max-w-4xl px-4">
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-semibold tracking-tight"
        >
          {t("sidebar.settings")}
        </motion.h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("settings.make_home")}</p>

        <div className="mt-8 space-y-4">
          <Section icon={User} title={t("settings.profile")}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("settings.display_name")} defaultValue={user?.name || ""} />
              <Field label={t("settings.email")} defaultValue={user?.email || ""} />
              <Field label={t("settings.pronouns")} defaultValue="he/him" />
              <Field label={t("settings.birthday")} defaultValue="1998-03-12" type="date" />
            </div>
          </Section>

          <Section icon={Palette} title={t("settings.appearance")}>
            <Row label={t("settings.theme")} desc={t("settings.theme_desc")}>
              <div className="inline-flex rounded-full border border-border bg-background/40 p-1">
                <button
                  onClick={() => theme === "dark" && toggle()}
                  className={`rounded-full px-4 py-1.5 text-xs ${theme === "light" ? "gradient-primary text-primary-foreground" : ""}`}
                >
                  {t("settings.light")}
                </button>
                <button
                  onClick={() => theme === "light" && toggle()}
                  className={`rounded-full px-4 py-1.5 text-xs ${theme === "dark" ? "gradient-primary text-primary-foreground" : ""}`}
                >
                  {t("settings.dark")}
                </button>
              </div>
            </Row>
          </Section>

          <Section icon={Globe} title={t("settings.language")}>
            <Row label={t("settings.display_language")} desc={t("settings.language_desc")}>
              <select 
                value={i18n.language} 
                onChange={(e) => changeLanguage(e.target.value)}
                className="rounded-full border border-border bg-background/40 px-4 py-1.5 text-xs"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
              </select>
            </Row>
          </Section>

          <Section icon={Bell} title={t("settings.notifications")}>
            <Row label={t("settings.daily_remind")} desc={t("settings.daily_desc")}>
              <Switch checked={notif} onCheckedChange={setNotif} />
            </Row>
            <Row label={t("settings.weekly_report")} desc={t("settings.weekly_desc")}>
              <Switch defaultChecked />
            </Row>
          </Section>

          <Section icon={Shield} title={t("settings.privacy")}>
            <Row label={t("settings.encryption")} desc={t("settings.encryption_desc")}>
              <Switch checked={privacy} onCheckedChange={setPrivacy} />
            </Row>
            <Row
              label={t("settings.anonymous")}
              desc={t("settings.anonymous_desc")}
            >
              <Switch />
            </Row>
          </Section>

          <Section icon={Download} title={t("settings.your_data")}>
            <Row
              label={t("settings.export")}
              desc={t("settings.export_desc")}
            >
              <Button size="sm" variant="outline" className="rounded-full">
                {t("settings.download_zip")}
              </Button>
            </Row>
            <Row
              label={t("settings.delete_acc")}
              desc={t("settings.delete_desc")}
              danger
            >
              <Button size="sm" variant="destructive" className="rounded-full">
                <Trash2 className="mr-1 h-3.5 w-3.5" /> {t("settings.delete_btn")}
              </Button>
            </Row>
          </Section>
        </div>
      </div>
      <Footer />
    </main>
  );
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass rounded-3xl p-6"
    >
      <div className="mb-5 flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl gradient-soft">
          <Icon className="h-4 w-4" />
        </span>
        <h2 className="text-base font-semibold">{title}</h2>
      </div>
      <div className="space-y-3">{children}</div>
    </motion.section>
  );
}

function Field({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs text-muted-foreground">{label}</span>
      <Input {...props} className="h-11 rounded-2xl border-border bg-background/40" />
    </label>
  );
}

function Row({
  label,
  desc,
  children,
  danger,
}: {
  label: string;
  desc: string;
  children: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-background/40 p-4 ${danger ? "border-destructive/30" : ""}`}
    >
      <div className="min-w-0 max-w-md">
        <p className="text-sm font-medium">{label}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
      </div>
      {children}
    </div>
  );
}
