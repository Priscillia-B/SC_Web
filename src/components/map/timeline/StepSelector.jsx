import { Settings2 } from "lucide-react";

export default function StepSelector({
  stepMode,
  setStepMode,
  hasInterventions,
}) {
  return (
    <div className="relative group">
      <Settings2 className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500 pointer-events-none group-hover:text-blue-500 transition-colors shrink-0" />
      <select
        value={stepMode}
        onChange={(e) => setStepMode(e.target.value)}
        className="pl-8 pr-7 py-1 text-[11px] font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer hover:bg-white hover:border-blue-300 transition-all appearance-none shadow-sm whitespace-nowrap"
        title="Choisir le pas d'avancement"
      >
        <option value="1min">Pas : 1 min</option>
        <option value="10min">Pas : 10 min</option>
        <option value="1hour">Pas : 1 heure</option>
        {hasInterventions && (
          <option value="intervention">Pas : Intervention</option>
        )}
      </select>
      <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none shrink-0">
        <svg
          className="w-3 h-3 text-gray-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M19 9l-7 7-7-7"
          ></path>
        </svg>
      </div>
    </div>
  );
}
