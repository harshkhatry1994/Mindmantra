import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight, User } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "react-i18next";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — MindMitra" },
      { name: "description", content: "Sign in to your MindMitra wellness companion." },
    ],
  }),
  component: Login,
});

function Login() {
  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Your quiet space is waiting for you."
      cta="Sign in"
      alt="Don't have an account?"
      altLink="/signup"
      altCta="Create one"
      type="login"
    />
  );
}

export function AuthLayout({
  title,
  subtitle,
  cta,
  alt,
  altLink,
  altCta,
  name: showName,
  type
}: {
  title: string;
  subtitle: string;
  cta: string;
  alt: string;
  altLink: string;
  altCta: string;
  name?: boolean;
  type: "login" | "signup";
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { t } = useTranslation();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (type === "login") {
        const res = await api.auth.login({ email, password });
        await login(res.access_token);
        toast.success("Welcome back!");
        navigate({ to: "/dashboard" });
      } else {
        await api.auth.register({ name, email, password });
        toast.success("Account created. Please sign in.");
        navigate({ to: "/login" });
      }
    } catch (err: any) {
      toast.error(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="absolute left-6 top-6">
        <Logo />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-md"
      >
        <div className="absolute -inset-8 -z-10 gradient-primary opacity-20 blur-3xl" />
        <div className="glass-strong rounded-3xl p-8 shadow-elegant">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>

          <button className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl border border-border bg-background/50 px-4 py-3 text-sm font-medium transition hover:bg-background">
            <GoogleIcon /> Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> or with email{" "}
            <span className="h-px flex-1 bg-border" />
          </div>

          <form className="space-y-3" onSubmit={handleSubmit}>
            {showName && (
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <User className="h-4 w-4" />
                </span>
                <Input 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name" 
                  type="text" 
                  required
                  className="h-11 rounded-2xl border-border bg-background/40 pl-10" 
                />
              </div>
            )}
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Mail className="h-4 w-4" />
              </span>
              <Input 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com" 
                type="email" 
                required
                className="h-11 rounded-2xl border-border bg-background/40 pl-10" 
              />
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Lock className="h-4 w-4" />
              </span>
              <Input 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password" 
                type="password" 
                required
                className="h-11 rounded-2xl border-border bg-background/40 pl-10" 
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="mt-2 h-11 w-full rounded-2xl gradient-primary text-primary-foreground border-0 shadow-glow"
            >
              {loading ? "Please wait..." : cta} {!loading && <ArrowRight className="ml-1 h-4 w-4" />}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {alt}{" "}
            <Link to={altLink} className="font-medium text-foreground hover:underline">
              {altCta}
            </Link>
          </p>
        </div>
      </motion.div>
    </main>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h5.9c-.3 1.4-1.1 2.6-2.3 3.4v2.8h3.7c2.2-2 3.2-4.9 3.2-8.4z"
      />
      <path
        fill="#34A853"
        d="M12 23c3.1 0 5.6-1 7.5-2.8l-3.7-2.8c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H1.9v2.9C3.8 20.6 7.6 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.7 13.9c-.2-.7-.4-1.5-.4-2.4 0-.8.1-1.6.4-2.4V6.2H1.9C1.1 7.9.6 9.9.6 12s.5 4.1 1.3 5.8l3.8-2.9z"
      />
      <path
        fill="#EA4335"
        d="M12 5.4c1.7 0 3.2.6 4.4 1.7l3.3-3.3C17.6 1.9 15.1 1 12 1 7.6 1 3.8 3.4 1.9 7l3.8 2.9C6.6 7.4 9.1 5.4 12 5.4z"
      />
    </svg>
  );
}
