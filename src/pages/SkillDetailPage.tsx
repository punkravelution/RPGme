import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { db } from "../db";
import type { LogEvent, Skill, MetricDirection } from "../db";
import { calculateSkillXp, xpForCurrentLevel, xpToNextLevel } from "../engine/xp";
import { ATTRIBUTES } from "../engine/attributes";
import { getValidation, validateValue } from "../engine/validation";

/* ───────── Personal-best helper ───────── */

function computePBSet(events: LogEvent[], direction: MetricDirection): Set<string> {
  const pbIds = new Set<string>();
  let best: number | null = null;

  const isBetter = (v: number, cur: number) =>
    direction === "higher_is_better" ? v > cur : v < cur;

  // Walk events in ascending date order to find PBs
  const sorted = [...events].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  for (const ev of sorted) {
    if (best === null || isBetter(ev.value, best)) {
      best = ev.value;
      pbIds.add(ev.id);
    }
  }
  return pbIds;
}

/* ───────── Component ───────── */

export default function SkillDetailPage() {
  const { skillId } = useParams<{ skillId: string }>();

  const data = useLiveQuery(async () => {
    if (!skillId) return null;
    const skill = await db.skills.get(skillId);
    if (!skill) return null;
    const events = await db.logEvents
      .where("skillId")
      .equals(skillId)
      .toArray();
    // Sort ascending by date for XP calc & graph
    events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    return { skill, events };
  }, [skillId]);

  if (data === undefined) {
    return <p className="text-slate-400">Loading…</p>;
  }
  if (data === null) {
    return (
      <div className="mx-auto max-w-sm space-y-4">
        <p className="text-slate-400">Skill not found.</p>
        <Link to="/skills" className="text-indigo-400 hover:underline">
          ← Back to Skills
        </Link>
      </div>
    );
  }

  const { skill, events } = data;

  return (
    <div className="mx-auto max-w-sm space-y-6">
      <Link
        to="/skills"
        className="inline-block text-sm text-indigo-400 hover:underline"
      >
        ← Skills
      </Link>

      <SkillHeader skill={skill} events={events} />
      <ProgressGraph skill={skill} events={events} />
      <QuickAdd skill={skill} />
      <SkillHistory skill={skill} events={events} />
    </div>
  );
}

/* ───────── Header ───────── */

function SkillHeader({ skill, events }: { skill: Skill; events: LogEvent[] }) {
  const xpResult = calculateSkillXp(events, skill.direction);
  const { currentThreshold, nextThreshold } = xpForCurrentLevel(xpResult.totalXp);
  const toNext = xpToNextLevel(xpResult.totalXp);
  const range = nextThreshold - currentThreshold;
  const progress = range > 0 ? (xpResult.totalXp - currentThreshold) / range : 1;

  const attr = ATTRIBUTES.find((a) => a.skillIds.includes(skill.id));
  const lastEvent =
    events.length > 0 ? events[events.length - 1] : null;

  return (
    <div className="space-y-3">
      <div>
        <h1 className="text-2xl font-bold">{skill.name}</h1>
        {attr && (
          <p className="text-sm text-slate-400">{attr.name}</p>
        )}
      </div>

      {/* Level & XP */}
      <div className="rounded-lg border border-slate-700 bg-slate-800 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400">Level</span>
          <span className="text-lg font-bold text-indigo-400">
            {xpResult.level}
          </span>
        </div>

        {/* XP bar */}
        <div>
          <div className="mb-1 flex justify-between text-xs text-slate-500">
            <span>{xpResult.totalXp} XP</span>
            <span>
              {toNext > 0 ? `${toNext} to next` : "MAX"}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
        </div>

        {/* Best / Last */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-md bg-slate-700/50 p-2 text-center">
            <p className="text-xs text-slate-400">Best</p>
            <p className="text-sm font-semibold">
              {xpResult.bestValue !== null
                ? `${xpResult.bestValue} ${skill.metricUnit}`
                : "—"}
            </p>
          </div>
          <div className="rounded-md bg-slate-700/50 p-2 text-center">
            <p className="text-xs text-slate-400">Last</p>
            <p className="text-sm font-semibold">
              {lastEvent
                ? `${lastEvent.value} ${skill.metricUnit}`
                : "—"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────── Progress Graph ───────── */

function ProgressGraph({ skill, events }: { skill: Skill; events: LogEvent[] }) {
  if (events.length === 0) {
    return (
      <div className="rounded-lg border border-slate-700 bg-slate-800 p-4 text-center text-sm text-slate-500">
        No data yet — add your first record!
      </div>
    );
  }

  const chartData = events.map((ev) => ({
    date: new Date(ev.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    value: ev.value,
  }));

  const reversed = skill.direction === "lower_is_better";

  return (
    <div className="rounded-lg border border-slate-700 bg-slate-800 p-4">
      <h2 className="mb-3 text-sm font-semibold text-slate-300">Progress</h2>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="date"
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            tickLine={false}
          />
          <YAxis
            reversed={reversed}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            tickLine={false}
            width={40}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1e293b",
              border: "1px solid #334155",
              borderRadius: 8,
              color: "#e2e8f0",
              fontSize: 12,
            }}
            formatter={(v) => [`${v} ${skill.metricUnit}`, skill.metricName]}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#6366f1"
            strokeWidth={2}
            dot={{ fill: "#6366f1", r: 3 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ───────── Quick Add ───────── */

function QuickAdd({ skill }: { skill: Skill }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const validation = getValidation(skill.id);
  const numValue = Number(value);
  const canSubmit = value !== "" && !isNaN(numValue) && error === "";

  function handleChange(v: string) {
    setValue(v);
    setSuccess(false);
    if (v === "") {
      setError("");
      return;
    }
    const result = validateValue(skill.id, Number(v));
    setError(result.valid ? "" : result.message);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || saving) return;
    setSaving(true);

    const today = new Date().toISOString().slice(0, 10);
    const existing = await db.logEvents
      .where("skillId")
      .equals(skill.id)
      .filter((ev) => ev.date.slice(0, 10) === today)
      .first();

    if (existing) {
      const confirmed = window.confirm(
        `You already have a record for today (${existing.value} ${skill.metricUnit}). Update it to ${numValue}?`,
      );
      if (!confirmed) {
        setSaving(false);
        return;
      }
      await db.logEvents.update(existing.id, { value: numValue });
    } else {
      await db.logEvents.add({
        id: crypto.randomUUID(),
        skillId: skill.id,
        value: numValue,
        date: new Date().toISOString(),
      });
    }

    setValue("");
    setError("");
    setSaving(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2000);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-slate-700 bg-slate-800 p-4"
    >
      <h2 className="mb-3 text-sm font-semibold text-slate-300">Quick Add</h2>
      <div className="flex gap-2">
        <input
          type="number"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          className={`flex-1 rounded-lg border bg-slate-900 px-3 py-2 text-white placeholder-slate-500 focus:outline-none ${
            error
              ? "border-red-500 focus:border-red-500"
              : "border-slate-600 focus:border-indigo-500"
          }`}
          placeholder={`${validation.min}–${validation.max} ${skill.metricUnit}`}
          min={validation.min}
          max={validation.max}
          step="any"
        />
        <button
          type="submit"
          disabled={!canSubmit || saving}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-40"
        >
          {saving ? "…" : "Save"}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
      {success && (
        <p className="mt-1 text-xs text-green-400">✓ Saved!</p>
      )}
    </form>
  );
}

/* ───────── Skill History ───────── */

function SkillHistory({ skill, events }: { skill: Skill; events: LogEvent[] }) {
  const pbSet = computePBSet(events, skill.direction);

  // Show in descending date order
  const descEvents = [...events].reverse();

  if (descEvents.length === 0) {
    return null;
  }

  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold text-slate-300">History</h2>
      <div className="space-y-2">
        {descEvents.map((ev) => (
          <HistoryRow
            key={ev.id}
            event={ev}
            skill={skill}
            isPB={pbSet.has(ev.id)}
          />
        ))}
      </div>
    </div>
  );
}

function HistoryRow({
  event,
  skill,
  isPB,
}: {
  event: LogEvent;
  skill: Skill;
  isPB: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(String(event.value));
  const [error, setError] = useState("");

  function handleEditChange(v: string) {
    setEditValue(v);
    if (v === "") {
      setError("");
      return;
    }
    const result = validateValue(skill.id, Number(v));
    setError(result.valid ? "" : result.message);
  }

  async function handleSave() {
    const num = Number(editValue);
    const result = validateValue(skill.id, num);
    if (!result.valid) return;
    await db.logEvents.update(event.id, { value: num });
    setEditing(false);
    setError("");
  }

  const date = new Date(event.date);
  const dateStr = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div
      className={`rounded-lg border bg-slate-800 px-3 py-2 ${
        isPB ? "border-yellow-500/40" : "border-slate-700"
      }`}
    >
      {editing ? (
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              type="number"
              value={editValue}
              onChange={(e) => handleEditChange(e.target.value)}
              className={`flex-1 rounded border bg-slate-900 px-2 py-1 text-sm text-white focus:outline-none ${
                error ? "border-red-500" : "border-slate-600"
              }`}
              step="any"
              autoFocus
            />
            <button
              onClick={handleSave}
              className="rounded bg-indigo-600 px-2 py-1 text-xs text-white hover:bg-indigo-500"
            >
              ✓
            </button>
            <button
              onClick={() => {
                setEditing(false);
                setEditValue(String(event.value));
                setError("");
              }}
              className="rounded bg-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-600"
            >
              ✕
            </button>
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm text-slate-400">{dateStr}</span>
            {isPB && (
              <span className="ml-2 text-xs text-yellow-400">⭐ PB</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold">
              {event.value}{" "}
              <span className="text-sm text-slate-400">
                {skill.metricUnit}
              </span>
            </span>
            <button
              onClick={() => setEditing(true)}
              className="rounded p-1 text-slate-500 transition-colors hover:bg-indigo-500/20 hover:text-indigo-400"
              title="Edit"
            >
              ✎
            </button>
            <button
              onClick={() => db.logEvents.delete(event.id)}
              className="rounded p-1 text-slate-500 transition-colors hover:bg-red-500/20 hover:text-red-400"
              title="Delete"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
