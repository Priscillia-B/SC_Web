import { AlertCircle } from "lucide-react";

export default function HiddenDataWarning({
  hiddenMeasuresCount,
  showIncomplete,
  onToggleIncomplete,
}) {
  if (hiddenMeasuresCount <= 0) return null;

  return (
    <>
      <div className="flex items-center gap-1 text-[10px] text-orange-700 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
        <AlertCircle className="w-3 h-3 shrink-0" />
        <span className="font-semibold whitespace-nowrap">
          {hiddenMeasuresCount > 1
            ? `${hiddenMeasuresCount} mesures sans date`
            : "1 mesure sans date"}
        </span>
      </div>
      {onToggleIncomplete && (
        <label className="flex items-center gap-1 cursor-pointer text-[10px] text-gray-600 hover:text-blue-600 transition-colors select-none">
          <input
            type="checkbox"
            checked={!!showIncomplete}
            onChange={onToggleIncomplete}
            className="accent-blue-600 w-3 h-3 cursor-pointer shrink-0"
          />
          <span className="whitespace-nowrap">Afficher tout</span>
        </label>
      )}
    </>
  );
}
