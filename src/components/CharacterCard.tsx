import type { Character } from "../db";
import type { CharacterStats } from "../hooks/useCharacterStats";

const ATTR_COLORS: Record<string, string> = {
  strength: "bg-red-500",
  agility: "bg-green-500",
  intelligence: "bg-blue-500",
};

interface Props {
  character: Character;
  stats: CharacterStats;
  onEdit: () => void;
}

export default function CharacterCard({ character, stats, onEdit }: Props) {
  return (
    <div className="mx-auto max-w-sm space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-600 text-2xl font-bold">
          {character.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{character.name}</h1>
          <p className="text-sm text-slate-400">
            Level {stats.characterLevel}
          </p>
        </div>
        <button
          onClick={onEdit}
          className="rounded-lg border border-slate-600 px-3 py-1.5 text-xs text-slate-400 transition-colors hover:bg-slate-700 hover:text-white"
        >
          Edit
        </button>
      </div>

      {/* Character info */}
      <div className="grid grid-cols-3 gap-3 text-center">
        <InfoTile label="Age" value={String(character.age)} />
        <InfoTile label="Height" value={`${character.height} cm`} />
        <InfoTile label="Weight" value={`${character.weight} kg`} />
      </div>

      {/* Attributes */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-300">Attributes</h2>
        {stats.attributes.map((attr) => (
          <div
            key={attr.config.id}
            className="rounded-lg border border-slate-700 bg-slate-800 p-3"
          >
            <div className="mb-1 flex items-center justify-between">
              <span className="font-medium">{attr.config.name}</span>
              <span className="text-sm text-slate-400">
                Lvl {attr.level}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-700">
              <div
                className={`h-full rounded-full ${ATTR_COLORS[attr.config.id] ?? "bg-slate-500"}`}
                style={{ width: `${Math.min(attr.level * 10, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Best Results */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-300">Best Results</h2>
        <div className="rounded-lg border border-slate-700 bg-slate-800 divide-y divide-slate-700">
          {stats.attributes.flatMap((attr) =>
            attr.skillStats.map((ss) => (
              <div
                key={ss.skill.id}
                className="flex items-center justify-between px-3 py-2"
              >
                <span className="text-sm text-slate-300">{ss.skill.name}</span>
                <span className="text-sm font-semibold">
                  {ss.bestValue !== null ? (
                    <>
                      {ss.bestValue}{" "}
                      <span className="text-slate-400">
                        {ss.skill.metricUnit}
                      </span>
                    </>
                  ) : (
                    <span className="italic text-slate-500">—</span>
                  )}
                </span>
              </div>
            )),
          )}
        </div>
      </div>
    </div>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-800 p-2">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
