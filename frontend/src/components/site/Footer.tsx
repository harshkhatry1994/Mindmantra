import { Link } from "@tanstack/react-router";
import { Github, Twitter, Instagram, Shield } from "lucide-react";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="px-4 pb-10 pt-20">
      <div className="mx-auto max-w-6xl glass rounded-3xl p-8 md:p-12">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">
              A calm space to be heard. MindMitra blends ambient AI care with human-grade design —
              built privacy-first, end-to-end encrypted.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-background/40 px-3 py-1.5 text-xs text-muted-foreground">
              <Shield className="h-3.5 w-3.5 text-teal" /> Privacy-first · Your data stays yours
            </div>
          </div>
          <div>
            <h4 className="font-display text-sm font-semibold">Product</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/dashboard" className="hover:text-foreground">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-foreground">
                  Features
                </Link>
              </li>
              <li>
                <Link to="/settings" className="hover:text-foreground">
                  Settings
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-display text-sm font-semibold">Company</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <a className="hover:text-foreground" href="#">
                  About
                </a>
              </li>
              <li>
                <a className="hover:text-foreground" href="#">
                  Privacy
                </a>
              </li>
              <li>
                <a className="hover:text-foreground" href="#">
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} MindMitra. Made with care.</p>
          <div className="flex items-center gap-3">
            <a href="#" aria-label="Twitter" className="rounded-full p-2 hover:bg-secondary">
              <Twitter className="h-4 w-4" />
            </a>
            <a href="#" aria-label="Instagram" className="rounded-full p-2 hover:bg-secondary">
              <Instagram className="h-4 w-4" />
            </a>
            <a href="#" aria-label="GitHub" className="rounded-full p-2 hover:bg-secondary">
              <Github className="h-4 w-4" />
            </a>
          </div>
        </div>
        <p className="mt-4 text-center text-[11px] text-muted-foreground">
          This platform is not a replacement for professional mental health care. If you are in
          crisis, please call your local emergency number.
        </p>
      </div>
    </footer>
  );
}
