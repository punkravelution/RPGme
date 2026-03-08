import { useState } from "react";
import { db } from "../db";
import type { Character } from "../db";

interface Props {
  existing?: Character;
  onDone: () => void;
}

export default function CharacterForm({ existing, onDone }: Props) {
  const [name, setName] = useState(existing?.name ?? "");
  const [age, setAge] = useState(existing ? String(existing.age) : "");
  const [height, setHeight] = useState(existing ? String(existing.height) : "");
  const [weight, setWeight] = useState(existing ? String(existing.weight) : "");

  const isEdit = !!existing;
  const canSubmit =
    name.trim() !== "" && age !== "" && height !== "" && weight !== "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    const character: Character = {
      id: "main",
      name: name.trim(),
      age: Number(age),
      height: Number(height),
      weight: Number(weight),
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };

    await db.characters.put(character);
    onDone();
  }

  const inputClass =
    "w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none";

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">
        {isEdit ? "Edit Character" : "Create Character"}
      </h1>
      {!isEdit && (
        <p className="text-sm text-slate-400">
          Enter your details to begin your journey.
        </p>
      )}

      <div>
        <label className="mb-1 block text-sm text-slate-300">Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
          placeholder="Your name"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm text-slate-300">Age</label>
        <input
          type="number"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          className={inputClass}
          placeholder="25"
          min={1}
          max={150}
        />
      </div>

      <div>
        <label className="mb-1 block text-sm text-slate-300">Height (cm)</label>
        <input
          type="number"
          value={height}
          onChange={(e) => setHeight(e.target.value)}
          className={inputClass}
          placeholder="175"
          min={50}
          max={300}
        />
      </div>

      <div>
        <label className="mb-1 block text-sm text-slate-300">Weight (kg)</label>
        <input
          type="number"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          className={inputClass}
          placeholder="70"
          min={20}
          max={500}
          step={0.1}
        />
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={!canSubmit}
          className="flex-1 rounded-lg bg-indigo-600 py-2 font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-40"
        >
          {isEdit ? "Save" : "Start Adventure"}
        </button>
        {isEdit && (
          <button
            type="button"
            onClick={onDone}
            className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300 transition-colors hover:bg-slate-700"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
