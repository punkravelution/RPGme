import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db";
import type { Skill, LogEvent } from "../db";
import { validateValue } from "../engine/validation";

/* ───────── PB computation ───────── */

function computeGlobalPBs(
  events: LogEvent[],
  skillMap: Map<string, Skill>,
): Set<string> {
  // Group events by skillId (ascending order)
  const bySkill = new Map<string, LogEvent[]>();
  // Sort all events ascending by date
  const sorted = [...events].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );
  for (const ev of sorted) {
    const arr = bySkill.get(ev.skillId) ?? [];
    arr.push(ev);
    bySkill.set(ev.skillId, arr);
  }

  const pbIds = new Set<string>();
  for (const [skillId, evts] of bySkill) {
    const skill = skillMap.get(skillId);
    if (!skill) continue;
    const dir = skill.direction;
    let best: number | null = null;
    const isBetter = (v: number, cur: number) =>
      dir === "higher_is_better" ? v > cur : v < cur;
    for (const ev of evts) {
      if (best === null || isBetter(ev.value, best)) {
        best = ev.value;
        pbIds.add(ev.id);
      }
    }
  }
  return pbIds;
}

export default function HistoryPage() {
  const data = useLiveQuery(async () => {
    const events = await db.logEvents.orderBy("date").reverse().toArray();
    const skills = await db.skills.toArray();
    const skillMap = new Map<string, Skill>();
    for (const s of skills) skillMap.set(s.id, s);
    const pbSet = computeGlobalPBs(events, skillMap);
    return { events, skillMap, pbSet };
  });

  if (!data) {
    return <p className="text-slate-400">Loading…</p>;
  }

  const { events, skillMap, pbSet } = data;

  if (events.length === 0) {
    return (
      <div className="mx-auto max-w-sm">
        <h1 className="mb-4 text-2xl font-bold">History</h1>
        <p className="text-slate-500">No events recorded yet.</p>
      </div>
    );
  }

  // Group events by date (YYYY-MM-DD)
  const grouped = new Map<string, typeof events>();
  for (const e of events) {
    const day = e.date.slice(0, 10);
    const arr = grouped.get(day) ?? [];
    arr.push(e);
    grouped.set(day, arr);
  }

  return (
    <div className="mx-auto max-w-sm space-y-6">
      <h1 className="text-2xl font-bold">History</h1>

      {[...grouped.entries()].map(([day, dayEvents]) => (
        <section key={day}>
          <h2 className="mb-2 text-sm font-semibold text-slate-400">
            {formatDate(day)}
          </h2>
          <div className="space-y-2">
            {dayEvents.map((e) => {
              const skill = skillMap.get(e.skillId);
              return (
                <HistoryEventRow
                  key={e.id}
                  event={e}
                  skill={skill ?? null}
                  isPB={pbSet.has(e.id)}
                />
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

/* ───────── Event Row with inline edit ───────── */

function HistoryEventRow({
  event,
  skill,
  isPB,
}: {
  event: LogEvent;
  skill: Skill | null;
  isPB: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(String(event.value));
  const [error, setError] = useState("");

  function handleEditChange(v: string) {
    setEditValue(v);
    if (v === "" || !skill) {
      setError("");
      return;
    }
    const result = validateValue(skill.id, Number(v));
    setError(result.valid ? "" : result.message);
  }

  async function handleSave() {
    if (!skill) return;
    const num = Number(editValue);
    const result = validateValue(skill.id, num);
    if (!result.valid) return;
    await db.logEvents.update(event.id, { value: num });
    setEditing(false);
    setError("");
  }

  return (
    <div
      className={`rounded-lg border bg-slate-800 px-3 py-2 ${
        isPB ? "border-yellow-500/40" : "border-slate-700"
      }`}
    >
      {editing ? (
        <div className="space-y-2">
          <p className="text-sm font-medium">{skill?.name ?? event.skillId}</p>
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
            <p className="font-medium">
              {skill?.name ?? event.skillId}
              {isPB && (
                <span className="ml-2 text-xs text-yellow-400">⭐ PB</span>
              )}
            </p>
            <p className="text-xs text-slate-400">
              {formatTime(event.date)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">
              {event.value}{" "}
              <span className="text-sm text-slate-400">
                {skill?.metricUnit ?? ""}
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
              title="Delete event"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function formatDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
