import { Play, Pause, ChevronLeft, ChevronRight } from "lucide-react";

export default function Controls({
  isPlaying,
  onTogglePlay,
  onStepBefore,
  onStepAfter,
  inputValue,
  onManualDateChange,
  onCommitDateChange,
  onKeyDown,
  value,
  startDate,
  endDate,
}) {
  return (
    <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">
      <button
        onClick={onTogglePlay}
        className={`flex items-center gap-1 px-2 py-1 rounded-md transition-all cursor-pointer ${
          isPlaying
            ? "bg-blue-500 text-white"
            : "bg-gray-50 text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-200"
        }`}
        title={isPlaying ? "Pause" : "Lecture automatique"}
      >
        {isPlaying ? (
          <Pause size={14} fill="currentColor" />
        ) : (
          <Play size={14} fill="currentColor" />
        )}
        <span className="text-xs font-medium">
          {isPlaying ? "Pause" : "Lecture"}
        </span>
      </button>

      <button
        onMouseDown={() => onStepBefore.start()}
        onMouseUp={onStepBefore.stop}
        onMouseLeave={onStepBefore.stop}
        className="p-1 rounded-md bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-blue-600 transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer border border-gray-200"
        disabled={value <= startDate}
        title="Reculer"
      >
        <ChevronLeft size={16} />
      </button>

      <div className="bg-linear-to-r from-blue-500 to-blue-600 text-white rounded-md shadow-md min-w-[150px]">
        <input
          type="text"
          value={inputValue}
          onChange={onManualDateChange}
          onBlur={() => {
            onCommitDateChange();
          }}
          onKeyDown={onKeyDown}
          className="bg-transparent text-white font-semibold text-xs text-center w-full px-2 py-1 focus:outline-none focus:bg-blue-700 transition placeholder-blue-200"
          placeholder="JJ/MM/AAAA HH:mm"
        />
      </div>

      <button
        onMouseDown={() => onStepAfter.start()}
        onMouseUp={onStepAfter.stop}
        onMouseLeave={onStepAfter.stop}
        className="p-1 rounded-md bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-blue-600 transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer border border-gray-200"
        disabled={value >= endDate}
        title="Avancer"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
