"use client";

import { useState } from "react";
import { Plus, Pin, Trash2, PinOff, X } from "lucide-react";
import { useTranslation } from "@/lib/language/useTranslation";
import type { DevNote } from "@/types/database";

interface DevNotesProps {
  initialNotes: DevNote[];
}

export default function DevNotes({ initialNotes }: DevNotesProps) {
  const { t } = useTranslation();
  const [notes, setNotes] = useState<DevNote[]>(initialNotes);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const sorted = [...notes].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });

  function handleCreate() {
    if (!title.trim()) return;
    const now = new Date().toISOString();
    const newNote: DevNote = {
      id: `note-${Date.now()}`,
      title: title.trim(),
      content: content.trim(),
      pinned: false,
      created_at: now,
      updated_at: now,
    };
    setNotes((prev) => [newNote, ...prev]);
    setTitle("");
    setContent("");
    setShowForm(false);
  }

  function handleUpdate() {
    if (!editingId || !title.trim()) return;
    setNotes((prev) =>
      prev.map((n) =>
        n.id === editingId
          ? { ...n, title: title.trim(), content: content.trim(), updated_at: new Date().toISOString() }
          : n
      )
    );
    setEditingId(null);
    setTitle("");
    setContent("");
  }

  function handleEdit(note: DevNote) {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setShowForm(false);
  }

  function handleDelete(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setTitle("");
      setContent("");
    }
  }

  function togglePin(id: string) {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n))
    );
  }

  function cancelForm() {
    setShowForm(false);
    setEditingId(null);
    setTitle("");
    setContent("");
  }

  return (
    <div className="space-y-4">
      {/* Add note button */}
      {!showForm && !editingId && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-card px-4 py-3 font-mono text-sm text-muted transition-all hover:border-neon-blue/30 hover:text-foreground w-full"
        >
          <Plus className="h-4 w-4" />
          {t("devNotes.newNote")}
        </button>
      )}

      {/* Create / Edit form */}
      {(showForm || editingId) && (
        <div className="rounded-xl border border-neon-blue/30 bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs font-semibold text-neon-blue">
              {editingId ? t("devNotes.editNote") : t("devNotes.newNote")}
            </p>
            <button onClick={cancelForm} className="text-muted hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("devNotes.titlePlaceholder")}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground placeholder:text-muted focus:border-neon-blue/50 focus:outline-none"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t("devNotes.contentPlaceholder")}
            rows={4}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground placeholder:text-muted focus:border-neon-blue/50 focus:outline-none"
          />
          <button
            onClick={editingId ? handleUpdate : handleCreate}
            disabled={!title.trim()}
            className="rounded-lg bg-neon-blue/10 px-4 py-2 font-mono text-sm text-neon-blue transition-all hover:bg-neon-blue/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {editingId ? t("devNotes.saveChanges") : t("devNotes.createNote")}
          </button>
        </div>
      )}

      {/* Notes list */}
      <div className="space-y-3">
        {sorted.map((note) => {
          const date = new Date(note.updated_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });
          return (
            <div
              key={note.id}
              className={`rounded-xl border p-4 transition-all ${
                note.pinned
                  ? "border-neon-orange/30 bg-neon-orange/5"
                  : "border-border bg-card"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  onClick={() => handleEdit(note)}
                  className="flex-1 text-left"
                >
                  <div className="flex items-center gap-2">
                    {note.pinned && <Pin className="h-3 w-3 text-neon-orange" />}
                    <span className="font-mono text-sm font-semibold text-foreground">
                      {note.title}
                    </span>
                  </div>
                  {note.content && (
                    <p className="mt-1.5 whitespace-pre-wrap font-mono text-xs text-muted line-clamp-3">
                      {note.content}
                    </p>
                  )}
                  <p className="mt-2 font-mono text-[10px] text-muted">{date}</p>
                </button>
                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => togglePin(note.id)}
                    className="rounded p-1 text-muted hover:bg-card hover:text-foreground"
                    title={note.pinned ? t("devNotes.unpin") : t("devNotes.pin")}
                  >
                    {note.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    onClick={() => handleDelete(note.id)}
                    className="rounded p-1 text-muted hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {notes.length === 0 && !showForm && (
        <p className="py-8 text-center font-mono text-sm text-muted">
          {t("devNotes.emptyState")}
        </p>
      )}
    </div>
  );
}
