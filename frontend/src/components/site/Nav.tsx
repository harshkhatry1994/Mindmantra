import { Link } from "@tanstack/react-router";
import { Moon, Sun, Menu, X } from "lucide-react";
import { useState } from "react";
import { useTheme } from "@/lib/theme";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "react-i18next";

export function Nav() {
  const { theme, toggle } = useTheme();
  const { isAuthenticated, user } = useAuth();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const links = [
    { to: "/", label: t("sidebar.home") || "Home" },
    ...(isAuthenticated ? [{ to: "/dashboard", label: t("sidebar.overview") || "Dashboard" }] : []),
    { to: "/settings", label: t("sidebar.settings") || "Settings" },
  ];

  return (
    <header className="sticky top-0 z-50 px-4 pt-4">
      <nav className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl glass px-4 py-3">
        <Logo />
        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{
                className:
                  "rounded-full px-4 py-2 text-sm font-medium bg-secondary text-foreground",
              }}
              activeOptions={{ exact: l.to === "/" }}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            aria-label="Toggle theme"
            onClick={toggle}
            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="hidden md:block">
                <Button variant="ghost" size="sm">
                  {t("auth.sign_in")}
                </Button>
              </Link>
              <Link to="/signup" className="hidden md:block">
                <Button
                  size="sm"
                  className="rounded-full gradient-primary text-primary-foreground border-0"
                >
                  {t("auth.create_account")}
                </Button>
              </Link>
            </>
          ) : (
            <Link to="/dashboard" className="hidden md:block">
               <div className="h-9 w-9 rounded-full gradient-primary flex items-center justify-center text-[10px] font-bold text-white uppercase">
                  {user?.name?.[0] || "U"}
               </div>
            </Link>
          )}
          <button
            onClick={() => setOpen((o) => !o)}
            className="md:hidden rounded-full p-2 hover:bg-secondary"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="mx-auto mt-2 max-w-6xl glass rounded-2xl p-3 md:hidden">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-4 py-2 text-sm hover:bg-secondary"
            >
              {l.label}
            </Link>
          ))}
          <Link
            to="/login"
            onClick={() => setOpen(false)}
            className="block rounded-xl px-4 py-2 text-sm hover:bg-secondary"
          >
            {t("auth.sign_in")}
          </Link>
          <Link
            to="/signup"
            onClick={() => setOpen(false)}
            className="block rounded-xl px-4 py-2 text-sm font-medium hover:bg-secondary"
          >
            {t("auth.create_account")}
          </Link>
        </div>
      )}
    </header>
  );
}
