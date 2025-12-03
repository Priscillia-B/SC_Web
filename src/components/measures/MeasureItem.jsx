import { MapPin, Box, ChevronRight, AlertCircle } from "lucide-react";
import { useEffect, useRef } from "react";

export default function MeasureItem({
  measure,
  isHovered,
  onClick,
  onMouseEnter,
}) {
  const itemRef = useRef(null);
  const hasEquipment = !!measure.equipment;
  const measureName = measure.title || measure.equipment?.name;
  const equipmentName = measure.equipment ? measure.equipment.name : null;

  useEffect(() => {
    if (isHovered && itemRef.current) {
      itemRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [isHovered]);

  const getContainerStyle = () => {
    if (isHovered) return "bg-blue-50 border-blue-400 shadow-md translate-x-1";
    if (!hasEquipment)
      return "bg-amber-50 border-amber-300 hover:bg-amber-100 hover:shadow-sm";
    return "bg-white/60 border-transparent hover:bg-white hover:border-gray-200 hover:shadow-sm";
  };

  const getIconStyle = () => {
    if (isHovered) return "bg-blue-500 text-white";
    if (!hasEquipment) return "bg-amber-100 text-amber-600";
    return "bg-gray-100 text-gray-500 group-hover:bg-blue-100 group-hover:text-blue-600";
  };

  return (
    <div
      ref={itemRef}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className={`
      group relative flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-all duration-200 ease-in-out
        ${getContainerStyle()}
      `}
    >
      <div className="flex items-center gap-3 overflow-hidden">
        <div
          className={`
            shrink-0 w-10 h-10 rounded-lg flex items-center justify-center 
            transition-colors duration-200
            ${getIconStyle()}
        `}
        >
          {!hasEquipment ? <AlertCircle size={20} /> : <MapPin size={20} />}
        </div>

        <div className="flex flex-col flex-1 min-w-0">
          <h3
            className={`text-sm font-bold leading-tight mb-1 wrap-break-word ${
              isHovered ? "text-blue-700" : "text-gray-800"
            }`}
          >
            {measureName}
          </h3>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
            {!hasEquipment ? (
              <span
                className={`text-amber-600 ${
                  isHovered && "text-gray-400"
                } font-medium`}
              >
                Aucun équipement
              </span>
            ) : (
              <>
                {equipmentName && (
                  <span className="text-gray-400 border-r border-gray-300 pr-2 mr-0">
                    {equipmentName}
                  </span>
                )}

                <div className="flex items-center gap-1 whitespace-nowrap">
                  <Box size={12} />
                  <span>{measure.equipmentCount}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <ChevronRight
        size={16}
        className={`
            shrink-0 ml-2
            transition-transform duration-200 
            ${
              isHovered
                ? "text-blue-400 translate-x-1"
                : "text-gray-300 group-hover:text-gray-400 group-hover:translate-x-1"
            }
            ${!hasEquipment && !isHovered ? "text-amber-300" : ""}
        `}
      />
    </div>
  );
}
