"use client";

import { useState } from "react";
import {
  Plus,
  ChevronUp,
  ChevronDown,
  Pencil,
  Trash2,
  X,
  Check,
} from "lucide-react";
import Switch from "@/components/ui/Switch";
import type {
  ChecklistStep,
  ChecklistCategory,
  MemberStepCompletion,
  TeamMember,
} from "@/types/database";

interface ChecklistBuilderProps {
  steps: ChecklistStep[];
  completions: MemberStepCompletion[];
  members: TeamMember[];
}

const CATEGORY_COLORS: Record<string, string> = {
  setup: "bg-neon-blue/10 text-neon-blue border-neon-blue/30",
  docs: "bg-green-500/10 text-green-500 border-green-500/30",
  code: "bg-neon-orange/10 text-neon-orange border-neon-orange/30",
  review: "bg-violet-500/10 text-violet-500 border-violet-500/30",
};

const CATEGORIES: ChecklistCategory[] = ["setup", "docs", "code", "review"];

interface StepFormData {
  title: string;
  description: string;
  category: ChecklistCategory;
  required: boolean;
}

const EMPTY_FORM: StepFormData = {
  title: "",
  description: "",
  category: "setup",
  required: true,
};

export default function ChecklistBuilder({
  steps: initialSteps,
  completions,
  members,
}: ChecklistBuilderProps) {
  const [steps, setSteps] = useState<ChecklistStep[]>(initialSteps);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<StepFormData>(EMPTY_FORM);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState<StepFormData>(EMPTY_FORM);

  function handleMoveUp(index: number) {
    if (index === 0) return;
    const updated = [...steps];
    [updated[index - 1], updated[index]] = [updated[index], updated[index - 1]];
    updated.forEach((s, i) => (s.order = i + 1));
    setSteps(updated);
  }

  function handleMoveDown(index: number) {
    if (index === steps.length - 1) return;
    const updated = [...steps];
    [updated[index], updated[index + 1]] = [updated[index + 1], updated[index]];
    updated.forEach((s, i) => (s.order = i + 1));
    setSteps(updated);
  }

  function handleDelete(id: string) {
    setSteps((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      updated.forEach((s, i) => (s.order = i + 1));
      return updated;
    });
  }

  function handleStartEdit(step: ChecklistStep) {
    setEditingId(step.id);
    setEditForm({
      title: step.title,
      description: step.description,
      category: step.category,
      required: step.required,
    });
  }

  function handleSaveEdit() {
    if (!editingId || !editForm.title.trim()) return;
    setSteps((prev) =>
      prev.map((s) =>
        s.id === editingId
          ? { ...s, title: editForm.title, description: editForm.description, category: editForm.category, required: editForm.required }
          : s
      )
    );
    setEditingId(null);
  }

  function handleAddStep() {
    if (!addForm.title.trim()) return;
    const newStep: ChecklistStep = {
      id: `step-${Date.now()}`,
      title: addForm.title,
      description: addForm.description,
      category: addForm.category,
      required: addForm.required,
      order: steps.length + 1,
      created_at: new Date().toISOString(),
    };
    setSteps((prev) => [...prev, newStep]);
    setAddForm(EMPTY_FORM);
    setShowAdd(false);
  }

  const sorted = [...steps].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-4">
      {/* Steps list */}
      {sorted.map((step, index) => {
        const completedCount = completions.filter(
          (c) => c.step_id === step.id
        ).length;
        const isEditing = editingId === step.id;
        const catCls = CATEGORY_COLORS[step.category] ?? CATEGORY_COLORS.setup;

        if (isEditing) {
          return (
            <div
              key={step.id}
              className="rounded-xl border border-neon-blue/30 bg-card p-4"
            >
              <StepForm
                form={editForm}
                onChange={setEditForm}
                onSave={handleSaveEdit}
                onCancel={() => setEditingId(null)}
                saveLabel="Save"
              />
            </div>
          );
        }

        return (
          <div
            key={step.id}
            className="group rounded-xl border border-border bg-card p-4 transition-all hover:border-neon-blue/20"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-neon-blue/10 font-mono text-xs font-bold text-neon-blue">
                  {step.order}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-medium text-foreground">
                      {step.title}
                    </span>
                    <span
                      className={`rounded-full border px-1.5 py-0.5 font-mono text-[9px] uppercase ${catCls}`}
                    >
                      {step.category}
                    </span>
                    {step.required ? (
                      <span className="rounded-full bg-neon-orange/10 px-1.5 py-0.5 font-mono text-[9px] text-neon-orange">
                        Required
                      </span>
                    ) : (
                      <span className="rounded-full bg-border/50 px-1.5 py-0.5 font-mono text-[9px] text-muted">
                        Optional
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-mono text-xs text-muted">
                    {step.description}
                  </p>
                  <p className="mt-1 font-mono text-xs text-neon-blue">
                    {completedCount}/{members.length} completed
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  onClick={() => handleMoveUp(index)}
                  disabled={index === 0}
                  className="rounded p-1 text-muted hover:bg-card hover:text-foreground disabled:opacity-30"
                >
                  <ChevronUp className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleMoveDown(index)}
                  disabled={index === sorted.length - 1}
                  className="rounded p-1 text-muted hover:bg-card hover:text-foreground disabled:opacity-30"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleStartEdit(step)}
                  className="rounded p-1 text-muted hover:bg-card hover:text-neon-blue"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(step.id)}
                  className="rounded p-1 text-muted hover:bg-card hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}

      {/* Add step */}
      {showAdd ? (
        <div className="rounded-xl border border-neon-blue/30 bg-card p-4">
          <StepForm
            form={addForm}
            onChange={setAddForm}
            onSave={handleAddStep}
            onCancel={() => {
              setShowAdd(false);
              setAddForm(EMPTY_FORM);
            }}
            saveLabel="Add Step"
          />
        </div>
      ) : (
        <button
          onClick={() => setShowAdd(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border py-4 font-mono text-sm text-muted transition-all hover:border-neon-blue/30 hover:text-neon-blue"
        >
          <Plus className="h-4 w-4" />
          Add Step
        </button>
      )}
    </div>
  );
}

function StepForm({
  form,
  onChange,
  onSave,
  onCancel,
  saveLabel,
}: {
  form: StepFormData;
  onChange: (f: StepFormData) => void;
  onSave: () => void;
  onCancel: () => void;
  saveLabel: string;
}) {
  return (
    <div className="space-y-3">
      <input
        type="text"
        value={form.title}
        onChange={(e) => onChange({ ...form, title: e.target.value })}
        placeholder="Step title"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground outline-none focus:border-neon-blue/50"
      />
      <textarea
        value={form.description}
        onChange={(e) => onChange({ ...form, description: e.target.value })}
        placeholder="Description"
        rows={2}
        className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground outline-none focus:border-neon-blue/50"
      />
      <div className="flex items-center gap-4">
        <select
          value={form.category}
          onChange={(e) =>
            onChange({ ...form, category: e.target.value as ChecklistCategory })
          }
          className="rounded-lg border border-border bg-background px-3 py-1.5 font-mono text-sm text-foreground outline-none"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c.charAt(0).toUpperCase() + c.slice(1)}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-muted">Required</span>
          <Switch
            checked={form.required}
            onCheckedChange={(v) => onChange({ ...form, required: v })}
          />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 font-mono text-sm text-muted hover:text-foreground"
        >
          <X className="h-3 w-3" />
          Cancel
        </button>
        <button
          onClick={onSave}
          disabled={!form.title.trim()}
          className="flex items-center gap-1 rounded-lg bg-neon-blue/10 px-3 py-1.5 font-mono text-sm text-neon-blue transition-all hover:bg-neon-blue/20 disabled:opacity-40"
        >
          <Check className="h-3 w-3" />
          {saveLabel}
        </button>
      </div>
    </div>
  );
}
