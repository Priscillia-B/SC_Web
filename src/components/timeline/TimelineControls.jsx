import React, { useRef } from "react";
import {
  CalendarDays,
  CalendarRange,
  Calendar as CalendarIcon,
  Clock,
  ChevronLeft,
  ChevronRight,
  CalendarSearch,
} from "lucide-react";
import { ViewMode } from "gantt-task-react";
import ViewButton from "./ViewButton";

export default function TimelineControls({
  viewMode,
  setViewMode,
  weekRange,
  handleWeekChange,
  setFocusDate,
}) {
  const inputRef = useRef(null);

  return (
    <div className="flex items-center gap-4">
      {viewMode === ViewMode.Hour && (
        <div className="flex items-center bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden h-[42px]">
          <button
            onClick={() => handleWeekChange("prev")}
            className="h-full px-2 hover:bg-gray-50 border-r border-gray-100 text-gray-600 active:bg-gray-100 transition-colors cursor-pointer"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="relative group pl-4 pr-8 h-full flex items-center justify-center min-w-[220px] hover:bg-gray-50 cursor-pointer transition-colors border-r border-gray-100">
            <div className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <span>{weekRange.start}</span>
              <span className="text-gray-400 text-xs mx-1">➜</span>
              <span>{weekRange.end}</span>
            </div>
            <input
              ref={inputRef}
              type="date"
              className="absolute inset-0 opacity-0 w-full cursor-pointer"
              onChange={(e) => {
                if (e.target.value) setFocusDate(new Date(e.target.value));
              }}
            />
            <div
              className="absolute right-2 text-blue-500 cursor-pointer"
              onClick={() => inputRef.current?.showPicker()}
            >
              <CalendarSearch size={16} />
            </div>
          </div>
          <button
            onClick={() => handleWeekChange("next")}
            className="h-full px-2 hover:bg-gray-50 text-gray-600 active:bg-gray-100 transition-colors cursor-pointer"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
      <div className="bg-white border border-gray-200 p-1.5 rounded-xl flex items-center shadow-sm">
        <ViewButton
          mode={ViewMode.Hour}
          label="Heure"
          icon={Clock}
          currentMode={viewMode}
          setViewMode={setViewMode}
        />
        <ViewButton
          mode={ViewMode.Day}
          label="Jour"
          icon={CalendarDays}
          currentMode={viewMode}
          setViewMode={setViewMode}
        />
        <ViewButton
          mode={ViewMode.Week}
          label="Semaine"
          icon={CalendarRange}
          currentMode={viewMode}
          setViewMode={setViewMode}
        />
        <ViewButton
          mode={ViewMode.Month}
          label="Mois"
          icon={CalendarIcon}
          currentMode={viewMode}
          setViewMode={setViewMode}
        />
      </div>
    </div>
  );
}
