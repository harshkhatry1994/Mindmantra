import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, BookHeart, Trash2, Edit2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

export const Route = createFileRoute("/dashboard/journal")({
  component: JournalPage,
});

const getPrompts = (t: any) => t("journal.prompts", { returnObjects: true }) || [];

function JournalPage() {
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const prompts = getPrompts(t);

  const { data: entries = [] } = useQuery({
    queryKey: ["journal_entries"],
    queryFn: () => api.journal.getEntries(),
  });

  const saveMutation = useMutation({
    mutationFn: (data: any) => api.journal.createEntry(data),
    onSuccess: () => {
      toast.success(t("journal.toast_saved") || "Entry saved and analyzed.");
      setText("");
      queryClient.invalidateQueries({ queryKey: ["journal_entries"] });
    },
    onError: () => toast.error(t("journal.toast_error") || "Failed to save entry")
  });

  const editMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: any }) => api.journal.editEntry(id, data),
    onSuccess: () => {
      toast.success(t("journal.toast_updated") || "Entry updated.");
      setText("");
      setEditingId(null);
      queryClient.invalidateQueries({ queryKey: ["journal_entries"] });
    },
    onError: () => toast.error(t("journal.toast_error") || "Failed to update entry")
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.journal.deleteEntry(id),
    onSuccess: () => {
      toast.success("Entry deleted");
      queryClient.invalidateQueries({ queryKey: ["journal_entries"] });
    },
  });

  function handleSave() {
    if (!text.trim()) return;
    if (editingId) {
      editMutation.mutate({ id: editingId, data: { content: text } });
    } else {
      saveMutation.mutate({ content: text });
    }
  }

  const lastEntry = entries[0];
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong rounded-3xl p-6 lg:col-span-2"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">
              {editingId ? "Edit Entry" : t("journal.title")}
            </h1>
            <p className="text-xs text-muted-foreground">{today}</p>
          </div>
          <div className="flex items-center gap-2">
            {editingId && (
              <Button
                onClick={() => {
                  setText("");
                  setEditingId(null);
                }}
                variant="ghost"
                size="sm"
                className="rounded-full px-4 text-muted-foreground hover:text-foreground"
              >
                Cancel
              </Button>
            )}
            <Button
              onClick={handleSave}
              disabled={saveMutation.isPending || editMutation.isPending || !text.trim()}
              size="sm"
              className="rounded-full gradient-primary text-primary-foreground border-0 px-6"
            >
              {(saveMutation.isPending || editMutation.isPending) ? t("journal.reflecting") : (editingId ? "Update" : t("journal.save_reflect"))}
            </Button>
          </div>
        </div>
        <div className="mb-4 flex flex-wrap gap-2">
          {prompts.map((p: string) => (
            <button
              key={p}
              onClick={() => setText((t) => (t ? t + "\n\n" : "") + p + "\n")}
              className="rounded-full border border-border bg-background/40 px-3 py-1.5 text-xs hover:bg-secondary"
            >
              {p}
            </button>
          ))}
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("journal.placeholder")}
          className="min-h-[360px] w-full resize-none rounded-2xl border border-border bg-background/40 p-5 font-display text-lg leading-relaxed outline-none focus:border-ring"
        />
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>{text.split(/\s+/).filter(Boolean).length} {t("journal.words")}</span>
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-primary" /> {t("journal.ai_ready")}
          </span>
        </div>
      </motion.div>

      <div className="space-y-4">
        <div className="glass rounded-3xl p-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <p className="text-sm font-medium">{t("journal.last_entry")}</p>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground italic">
            {lastEntry?.summary ? `"${lastEntry.summary}"` : t("journal.no_entry")}
          </p>
          {lastEntry?.tags && (
             <div className="mt-4 flex flex-wrap gap-2">
                {lastEntry.tags.map((tag: string) => (
                  <span key={tag} className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">{tag}</span>
                ))}
             </div>
          )}
        </div>

        <div className="glass rounded-3xl p-6">
          <div className="mb-3 flex items-center gap-2">
            <BookHeart className="h-4 w-4 text-primary" />
            <p className="text-sm font-medium">{t("journal.past_entries")}</p>
          </div>
          <ul className="space-y-3">
            {entries.length === 0 && <p className="text-xs text-muted-foreground italic">{t("journal.no_past")}</p>}
            {entries.map((p: any) => (
              <li
                key={p.id}
                className="group relative rounded-2xl border border-border bg-background/40 p-3 hover:bg-secondary/60 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium truncate max-w-[70%]">{p.content.substring(0, 30)}...</p>
                  <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        setText(p.content);
                        setEditingId(p.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="p-1 hover:text-sky mr-1"
                    >
                      <Edit2 className="h-3 w-3" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deleteMutation.mutate(p.id); }}
                      className="p-1 hover:text-rose"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{p.summary || p.content}</p>
                <p className="mt-1.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                  {new Date(p.created_at).toLocaleDateString()}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
