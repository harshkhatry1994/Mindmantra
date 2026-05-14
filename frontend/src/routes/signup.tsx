import { createFileRoute } from "@tanstack/react-router";
import { AuthLayout } from "./login";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Join MindMitra" },
      { name: "description", content: "Create your account and start your wellness journey." },
    ],
  }),
  component: Signup,
});

function Signup() {
  return (
    <AuthLayout
      title="Start your journey"
      subtitle="A compassionate space for your mind."
      cta="Create account"
      alt="Already have an account?"
      altLink="/login"
      altCta="Sign in"
      name
      type="signup"
    />
  );
}
