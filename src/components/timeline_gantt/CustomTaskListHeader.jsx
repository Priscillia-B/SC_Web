import { LayoutList, PlayCircle, StopCircle } from "lucide-react";

export default function CustomTaskListHeader({
  headerHeight,
  fontFamily,
  fontSize,
  rowWidth,
})  {
  return (
    <div
      className="flex items-center bg-slate-50 border-b border-slate-200 text-slate-700 font-bold text-xs uppercase tracking-wider"
      style={{
        height: headerHeight,
        width: rowWidth,
        fontFamily: fontFamily,
        fontSize: fontSize,
      }}
    >
      <div className="flex-1 px-4 border-r border-slate-200 flex items-center gap-2 overflow-hidden">
        <LayoutList size={14} className="shrink-0" />
        <span className="truncate">Mesures</span>
      </div>

      <div className="w-[100px] text-center border-r border-slate-200 shrink-0 flex items-center justify-center gap-1">
        <PlayCircle size={13} className="text-emerald-600" />
        <span>Début</span>
      </div>

      <div className="w-[100px] text-center shrink-0 flex items-center justify-center gap-1">
        <StopCircle size={13} className="text-rose-500" />
        <span>Fin</span>
      </div>
    </div>
  );
};

