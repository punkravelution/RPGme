import { Link } from "react-router-dom";
import { useCharacterStats } from "../hooks/useCharacterStats";
import type { SkillStat } from "../hooks/useCharacterStats";
import { xpForCurrentLevel } from "../engine/xp";

const ATTR_COLORS: Record<string, { bar: string; badge: string }> = {
  strength: { bar: "bg-red-500", badge: "bg-red-500/20 text-red-400" },
  agility: { bar: "bg-green-500", badge: "bg-green-500/20 text-green-400" },
  intelligence: { bar: "bg-blue-500", badge: "bg-blue-500/20 text-blue-400" },
};

export default function SkillsPage() {
  const stats = useCharacterStats();

  if (!stats) {
    return <p className="text-slate-400">Loading…</p>;
  }

  return (
    <div className="mx-auto max-w-sm space-y-6">
      <h1 className="text-2xl font-bold">Skills</h1>

      {stats.attributes.map((attr) => (
        <section key={attr.config.id} className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-300">
            {attr.config.name}
            <span className="ml-2 text-sm font-normal text-slate-500">
              Lvl {attr.level}
            </span>
          </h2>

          {attr.skillStats.map((ss) => (
            <SkillRow
              key={ss.skill.id}
              stat={ss}
              colors={ATTR_COLORS[ss.skill.attributeId]}
            />
          ))}
        </section>
      ))}
    </div>
  );
}

function SkillRow({
  stat,
  colors,
}: {
  stat: SkillStat;
  colors?: { bar: string; badge: string };
}) {
  const { currentThreshold, nextThreshold } = xpForCurrentLevel(stat.totalXp);
  const range = nextThreshold - currentThreshold;
  const progress = range > 0 ? (stat.totalXp - currentThreshold) / range : 1;

  return (
    <Link
      to={`/skills/${stat.skill.id}`}
      className="block rounded-lg border border-slate-700 bg-slate-800 p-3 transition-colors hover:border-slate-500"
    >
      {/* Header row */}
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-medium">{stat.skill.name}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${colors?.badge ?? "bg-slate-600 text-slate-300"}`}
          >
            Lvl {stat.level}
          </span>
        </div>
        <span className="text-xs text-slate-500">{stat.totalXp} XP</span>
      </div>

      {/* XP progress bar */}
      <div className="mb-2 h-2 overflow-hidden rounded-full bg-slate-700">
        <div
          className={`h-full rounded-full transition-all ${colors?.bar ?? "bg-slate-500"}`}
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>

      {/* Best value */}
      <p className="text-xs text-slate-400">
        Best:{" "}
        {stat.bestValue !== null ? (
          <span className="text-slate-200">
            {stat.bestValue} {stat.skill.metricUnit}
          </span>
        ) : (
          <span className="italic text-slate-500">no records yet</span>
        )}
      </p>
    </Link>
  );
}
