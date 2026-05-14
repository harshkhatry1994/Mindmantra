import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  MessageCircleHeart,
  LineChart,
  BookHeart,
  Sparkles,
  HeartPulse,
  ShieldAlert,
  FileText,
  ArrowRight,
  Quote,
  Star,
  Wind,
  Droplets,
  Music,
} from "lucide-react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";
import heroOrb from "@/assets/hero-orb.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MindMitra — Your AI Mental Wellness Companion" },
      {
        name: "description",
        content:
          "Talk, track, journal and heal. MindMitra blends ambient AI care with a calming, premium experience.",
      },
      { property: "og:title", content: "MindMitra — Your AI Mental Wellness Companion" },
      {
        property: "og:description",
        content:
          "Sometimes people don't need therapy first. Sometimes they just need someone who listens.",
      },
    ],
  }),
  component: Index,
});

const features = [
  {
    icon: MessageCircleHeart,
    title: "AI Wellness Chat",
    desc: "A patient companion that listens, reflects, and guides — never judges.",
    color: "var(--lavender)",
  },
  {
    icon: HeartPulse,
    title: "Mood Tracking",
    desc: "Capture how you feel in seconds. Watch patterns reveal themselves.",
    color: "var(--rose)",
  },
  {
    icon: BookHeart,
    title: "Smart Journaling",
    desc: "Guided prompts and AI reflections that turn writing into clarity.",
    color: "var(--teal)",
  },
  {
    icon: LineChart,
    title: "Emotional Analytics",
    desc: "See your inner weather in beautiful, honest charts.",
    color: "var(--sky)",
  },
  {
    icon: Sparkles,
    title: "Personal Wellness Tips",
    desc: "Tiny rituals tuned to your day — breathwork, music, movement.",
    color: "var(--mint)",
  },
  {
    icon: ShieldAlert,
    title: "Crisis Support",
    desc: "Calm, compassionate help when moments feel heavy.",
    color: "var(--rose)",
  },
  {
    icon: FileText,
    title: "Weekly AI Reports",
    desc: "A gentle Sunday letter summarising your emotional week.",
    color: "var(--lavender)",
  },
];

const tips = [
  { icon: Wind, title: "Box breathing · 4 min", tag: "Calm" },
  { icon: Droplets, title: "Sip water · stay hydrated", tag: "Body" },
  { icon: Music, title: "Lo-fi piano playlist", tag: "Mood" },
];

function Index() {
  return (
    <main className="min-h-screen">
      <Nav />
      <Hero />
      <Features />
      <AnalyticsPreview />
      <Tips />
      <Testimonials />
      <CTA />
      <Footer />
    </main>
  );
}

function Hero() {
  return (
    <section className="relative px-4 pt-16 md:pt-24">
      <div className="mx-auto max-w-6xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto inline-flex items-center gap-2 rounded-full border border-border glass px-4 py-1.5 text-xs text-muted-foreground"
        >
          <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-teal" />
          New · Voice journaling is here
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.05 }}
          className="mx-auto mt-6 max-w-4xl text-balance text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl"
        >
          Sometimes people don't need therapy first.{" "}
          <span className="gradient-text">Sometimes they just need someone who listens.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mx-auto mt-6 max-w-2xl text-balance text-base text-muted-foreground md:text-lg"
        >
          MindMitra is a quiet, intelligent space for your inner world — track moods, journal
          freely, and talk to a gentle AI companion that's always here.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <Link to="/signup">
            <Button
              size="lg"
              className="rounded-full gradient-primary text-primary-foreground border-0 shadow-glow h-12 px-7"
            >
              Start Your Journey <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
          <Link to="/dashboard">
            <Button size="lg" variant="outline" className="rounded-full glass h-12 px-7">
              Talk to AI Companion
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="relative mx-auto mt-16 max-w-4xl"
        >
          <div className="absolute -inset-10 -z-10 rounded-[3rem] gradient-primary opacity-20 blur-3xl" />
          <div className="glass-strong relative overflow-hidden rounded-[2rem] p-2 shadow-elegant">
            <div className="relative rounded-[1.5rem] gradient-soft p-6 md:p-10">
              <img
                src={heroOrb}
                alt="Calming wellness orb"
                width={1024}
                height={1024}
                className="mx-auto h-48 w-48 animate-pulse-soft md:h-64 md:w-64"
              />
              <div className="grid gap-3 md:grid-cols-3">
                <ChatBubble side="ai" delay={0.6}>
                  I'm here. How is your heart today?
                </ChatBubble>
                <ChatBubble side="me" delay={0.9}>
                  A little tired, but okay 🌿
                </ChatBubble>
                <ChatBubble side="ai" delay={1.2}>
                  Let's breathe together for a moment.
                </ChatBubble>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function ChatBubble({
  side,
  children,
  delay = 0,
}: {
  side: "ai" | "me";
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className={`glass rounded-2xl px-4 py-3 text-sm ${side === "ai" ? "text-foreground" : "gradient-primary text-primary-foreground border-0"}`}
    >
      {children}
    </motion.div>
  );
}

function Features() {
  return (
    <section className="px-4 pt-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Everything you need"
          title="A calmer way to care for your mind"
          subtitle="Seven thoughtful tools. One quiet companion. Designed to feel like a deep breath."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.5 }}
              className="group glass rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-elegant"
            >
              <div
                className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{ background: `color-mix(in oklab, ${f.color} 35%, transparent)` }}
              >
                <f.icon className="h-6 w-6 text-foreground" />
              </div>
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
              <div className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                Learn more <ArrowRight className="h-3 w-3" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <span className="rounded-full glass px-3 py-1 text-xs font-medium text-muted-foreground">
        {eyebrow}
      </span>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">{title}</h2>
      {subtitle && <p className="mt-3 text-balance text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

function AnalyticsPreview() {
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const heat = Array.from({ length: 28 }, (_, i) => 0.2 + Math.abs(Math.sin(i * 0.7)) * 0.8);
  const points = [40, 55, 48, 62, 70, 58, 75];
  const path = points
    .map((v, i) => `${i === 0 ? "M" : "L"} ${(i / (points.length - 1)) * 300} ${100 - v}`)
    .join(" ");

  return (
    <section className="px-4 pt-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Emotional analytics"
          title="See your inner weather"
          subtitle="Honest, beautiful insights into how you're really doing."
        />

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass rounded-3xl p-6 lg:col-span-2"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Mood trend · last 7 days</p>
                <p className="mt-1 text-2xl font-semibold">+18% calmer</p>
              </div>
              <span className="rounded-full gradient-primary px-3 py-1 text-xs text-primary-foreground">
                Improving
              </span>
            </div>
            <svg viewBox="0 0 300 100" className="mt-6 h-40 w-full">
              <defs>
                <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={`${path} L 300 100 L 0 100 Z`} fill="url(#g1)" />
              <path
                d={path}
                stroke="var(--primary)"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
              />
              {points.map((v, i) => (
                <circle
                  key={i}
                  cx={(i / (points.length - 1)) * 300}
                  cy={100 - v}
                  r="3"
                  fill="var(--primary)"
                />
              ))}
            </svg>
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              {days.map((d, i) => (
                <span key={i}>{d}</span>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass rounded-3xl p-6"
          >
            <p className="text-xs text-muted-foreground">Emotional heatmap · 4 weeks</p>
            <div className="mt-5 grid grid-cols-7 gap-1.5">
              {heat.map((v, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-md"
                  style={{
                    background: `color-mix(in oklab, var(--primary) ${Math.round(v * 80)}%, transparent)`,
                  }}
                />
              ))}
            </div>
            <div className="mt-5 rounded-2xl border border-border p-4">
              <p className="text-xs font-medium text-muted-foreground">AI insight</p>
              <p className="mt-1 text-sm">
                Your evenings are notably calmer this week. Consider an earlier wind-down on
                weekdays.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Tips() {
  return (
    <section className="px-4 pt-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="Tiny rituals" title="Small things, large feelings" />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {tips.map((t, i) => (
            <motion.div
              key={t.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass rounded-3xl p-6 hover:-translate-y-1 transition-transform"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl gradient-soft">
                <t.icon className="h-5 w-5" />
              </div>
              <p className="mt-4 text-base font-medium">{t.title}</p>
              <span className="mt-3 inline-flex rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">
                {t.tag}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  const items = [
    {
      name: "Aditi R.",
      role: "Designer · Bengaluru",
      text: "It feels like journaling with a friend who actually remembers what you said last week.",
    },
    {
      name: "Rohan M.",
      role: "Engineer · Pune",
      text: "The mood charts caught a pattern I'd been ignoring for months. Quietly life-changing.",
    },
    {
      name: "Sara K.",
      role: "Student · Delhi",
      text: "Five minutes with MindMitra at night and I sleep so much softer.",
    },
  ];
  return (
    <section className="px-4 pt-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="Loved quietly" title="Words from our community" />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {items.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass rounded-3xl p-6"
            >
              <Quote className="h-5 w-5 text-primary/60" />
              <blockquote className="mt-3 text-base leading-relaxed">{t.text}</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <div className="h-9 w-9 rounded-full gradient-primary" />
                <div>
                  <p className="text-sm font-medium">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
                <div className="ml-auto flex text-rose">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="px-4 pt-32">
      <div className="mx-auto max-w-5xl">
        <div className="relative overflow-hidden rounded-[2rem] glass-strong p-10 text-center md:p-16">
          <div className="absolute -inset-20 -z-10 gradient-primary opacity-20 blur-3xl" />
          <h2 className="mx-auto max-w-3xl text-balance text-3xl font-semibold tracking-tight md:text-5xl">
            Begin your <span className="gradient-text">quiet revolution</span> tonight.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Free forever for personal use. No ads. No selling your data. Just a kinder relationship
            with yourself.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/signup">
              <Button
                size="lg"
                className="rounded-full gradient-primary text-primary-foreground border-0 shadow-glow h-12 px-7"
              >
                Create your space
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button size="lg" variant="outline" className="rounded-full glass h-12 px-7">
                Explore demo
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
