import { useMemo } from "react";
import {
  formatDate,
  generateGraduations,
} from "../../../hooks/useTimelineLogic";

export default function Slider({
  startDate,
  endDate,
  value,
  onChange,
  onRelease,
}) {
  const graduations = useMemo(
    () => generateGraduations(startDate, endDate),
    [startDate, endDate]
  );

  const percentage =
    startDate && endDate && value
      ? ((value - startDate) / (endDate - startDate)) * 100
      : 0;

  return (
    <div className="px-6 pt-2 pb-3 flex items-center gap-4">
      <div className="text-[11px] text-gray-600 font-medium shrink-0 min-w-[75px]">
        {formatDate(startDate)}
      </div>

      <div className="flex-1 relative pb-5">
        <div className="relative h-2 bg-gray-100 rounded-full">
          {graduations.map((grad, idx) => (
            <div
              key={`tick-${idx}`}
              className={`absolute ${
                grad.isDay
                  ? "w-0.5 h-4 bg-gray-400 -bottom-1"
                  : "w-0.5 h-3 bg-gray-400 -bottom-0.5"
              }`}
              style={{
                left: `${grad.position}%`,
                transform: "translateX(-50%)",
              }}
            />
          ))}

          <div
            className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white border-2 border-blue-600 rounded-full shadow pointer-events-none"
            style={{ left: `calc(${percentage}% - 7px)` }}
          />
        </div>

        <div className="absolute top-4 left-0 right-0">
          {graduations.map((grad, idx) => (
            <div
              key={idx}
              className="absolute -translate-x-1/2"
              style={{ left: `${grad.position}%` }}
            >
              <span
                className={`text-center whitespace-nowrap ${
                  grad.isDay
                    ? "text-[11px] font-semibold text-gray-700"
                    : "text-[11px] font-medium text-gray-600"
                }`}
              >
                {grad.label}
              </span>
            </div>
          ))}
        </div>

        <input
          type="range"
          min={startDate}
          max={endDate}
          value={value || startDate}
          onChange={(e) => onChange(Number(e.target.value))}
          onMouseUp={(e) => onRelease(Number(e.target.value))}
          onTouchEnd={(e) => onRelease(Number(e.target.value))}
          className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>

      <div className="text-[11px] text-gray-600 font-medium shrink-0 min-w-[75px] text-right">
        {formatDate(endDate)}
      </div>
    </div>
  );
}
