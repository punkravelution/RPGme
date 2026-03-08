import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useNavigate } from "react-router-dom";
import { db } from "../db";
import { ATTRIBUTES } from "../engine/attributes";
import { getValidation, validateValue } from "../engine/validation";

export default function AddRecordPage() {
  const skills = useLiveQuery(() => db.skills.toArray());
  const navigate = useNavigate();

  const [selectedSkillId, setSelectedSkillId] = useState("");
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (!skills) {
    return <p className="text-slate-400">Loading…</p>;
  }

  const selectedSkill = skills.find((s) => s.id === selectedSkillId);
  const validation = selectedSkillId ? getValidation(selectedSkillId) : null;
  const numValue = Number(value);
  const canSubmit =
    selectedSkillId !== "" && value !== "" && !isNaN(numValue) && error === "";

  const grouped = ATTRIBUTES.map((attr) => ({
    attr,
    skills: skills.filter((s) => s.attributeId === attr.id),
  }));

  function handleValueChange(v: string) {
    setValue(v);
    if (v === "") {
      setError("");
      return;
    }
    const result = validateValue(selectedSkillId, Number(v));
    setError(result.valid ? "" : result.message);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || saving) return;

    setSaving(true);

    // Check for existing event on the same day + skill
    const today = new Date().toISOString().slice(0, 10);
    const existing = await db.logEvents
      .where("skillId")
      .equals(selectedSkillId)
      .filter((ev) => ev.date.slice(0, 10) === today)
      .first();

    if (existing) {
      const confirmed = window.confirm(
        `You already have a record for today (${existing.value} ${selectedSkill?.metricUnit ?? ""}). Update it to ${numValue}?`,
      );
      if (!confirmed) {
        setSaving(false);
        return;
      }
      await db.logEvents.update(existing.id, { value: numValue });
    } else {
      await db.logEvents.add({
        id: crypto.randomUUID(),
        skillId: selectedSkillId,
        value: numValue,
        date: new Date().toISOString(),
      });
    }

    setSelectedSkillId("");
    setValue("");
    setError("");
    setSaving(false);
    navigate("/history");
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm space-y-5">
      <h1 className="text-2xl font-bold">Add Record</h1>

      <div>
        <label className="mb-1 block text-sm text-slate-300">Skill</label>
        <select
          value={selectedSkillId}
          onChange={(e) => {
            setSelectedSkillId(e.target.value);
            setValue("");
            setError("");
          }}
          className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-white focus:border-indigo-500 focus:outline-none"
        >
          <option value="">Select a skill…</option>
          {grouped.map(({ attr, skills: groupSkills }) => (
            <optgroup key={attr.id} label={attr.name}>
              {groupSkills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {selectedSkill && validation && (
        <div>
          <label className="mb-1 block text-sm text-slate-300">
            {selectedSkill.metricName}{" "}
            <span className="text-slate-500">({selectedSkill.metricUnit})</span>
          </label>
          <input
            type="number"
            value={value}
            onChange={(e) => handleValueChange(e.target.value)}
            className={`w-full rounded-lg border bg-slate-800 px-3 py-2 text-white placeholder-slate-500 focus:outline-none ${
              error
                ? "border-red-500 focus:border-red-500"
                : "border-slate-600 focus:border-indigo-500"
            }`}
            placeholder={`${validation.min}–${validation.max}`}
            min={validation.min}
            max={validation.max}
            step="any"
            autoFocus
          />
          {error ? (
            <p className="mt-1 text-xs text-red-400">{error}</p>
          ) : (
            <p className="mt-1 text-xs text-slate-500">
              {selectedSkill.direction === "higher_is_better"
                ? "↑ Higher is better"
                : "↓ Lower is better"}
            </p>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={!canSubmit || saving}
        className="w-full rounded-lg bg-indigo-600 py-2 font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-40"
      >
        {saving ? "Saving…" : "Log Event"}
      </button>
    </form>
  );
}
