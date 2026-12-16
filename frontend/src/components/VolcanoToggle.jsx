import { Flame, Mountain } from "lucide-react";

export default function VolcanoToggle({ isActive, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isActive}
      className={`relative flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
        isActive
          ? "bg-orange-500/20 text-orange-300 border-orange-500/40 shadow-[0_0_15px_rgba(244,81,36,0.3)]"
          : "bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200"
      }`}
      title={isActive ? "Put the volcano to sleep" : "Activate the volcano"}
    >
      {isActive ? (
        <Flame className="w-3.5 h-3.5 text-orange-400" />
      ) : (
        <Mountain className="w-3.5 h-3.5" />
      )}
      <span className="hidden sm:inline">{isActive ? "Erupting" : "Dormant"}</span>
    </button>
  );
}
