import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db";
import { useCharacterStats } from "../hooks/useCharacterStats";
import CharacterForm from "../components/CharacterForm";
import CharacterCard from "../components/CharacterCard";

export default function HomePage() {
  const [editing, setEditing] = useState(false);

  const result = useLiveQuery(
    () => db.characters.get("main").then((c) => c ?? null),
    [],
  );
  const stats = useCharacterStats();

  if (result === undefined || stats === undefined) {
    return <p className="text-slate-400">Loading…</p>;
  }

  if (result === null) {
    return <CharacterForm onDone={() => {}} />;
  }

  if (editing) {
    return (
      <CharacterForm existing={result} onDone={() => setEditing(false)} />
    );
  }

  return (
    <CharacterCard
      character={result}
      stats={stats}
      onEdit={() => setEditing(true)}
    />
  );
}
