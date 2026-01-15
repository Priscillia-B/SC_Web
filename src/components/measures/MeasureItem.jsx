import {
  MapPin,
  Box,
  ChevronRight,
  AlertCircle,
  CalendarOff,
} from "lucide-react";
import { useEffect, useRef } from "react";

export default function MeasureItem({
  measure,
  isHovered,
  onClick,
  onMouseEnter,
  isSidebarOpen,
}) {
  const itemRef = useRef(null);
  const hoverTimeoutRef = useRef(null);

  const hasEquipment = !!measure.equipment;
  const hasDates = measure.installDate && measure.uninstallDate;

  const hasInstall = !!measure.installDate;
  const hasUninstall = !!measure.uninstallDate;
  const hasNoDates = !hasInstall && !hasUninstall;

  const measureName = measure.title || measure.equipment?.name;
  const equipmentName = measure.equipment ? measure.equipment.name : null;

  const length = measure.equipment?.length
    ? measure.equipment.length / 1000 + "m"
    : null;
  const displayEquipmentName =
    equipmentName && length ? `${equipmentName} - ${length}` : equipmentName;

  useEffect(() => {
    if (isHovered && itemRef.current && isSidebarOpen) {
      itemRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [isHovered, isSidebarOpen]);

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    if (!isSidebarOpen) return;
    hoverTimeoutRef.current = setTimeout(() => {
      onMouseEnter && onMouseEnter();
    }, 400); // Délai pour éviter le déclenchement pendant l'animation d'ouverture
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  };

  const getContainerStyle = () => {
    if (isHovered) {
      if (!hasEquipment)
        return "bg-red-50 border-red-400 shadow-md translate-x-1"; // ROUGE
      if (!hasDates)
        return "bg-amber-50 border-amber-400 shadow-md translate-x-1"; // AMBRE
      return "bg-blue-50 border-blue-400 shadow-md translate-x-1"; // BLEU
    }
    if (!hasEquipment)
      return "bg-red-50 border-red-300 hover:bg-red-100 hover:shadow-sm"; // ROUGE
    if (!hasDates)
      return "bg-amber-50 border-amber-300 hover:bg-amber-100 hover:shadow-sm"; // AMBRE

    return "bg-white/60 border-transparent hover:bg-white hover:border-gray-200 hover:shadow-sm"; // DEFAUT
  };

  const getIconStyle = () => {
    if (isHovered) {
      if (!hasEquipment) return "bg-red-500 text-white";
      if (!hasDates) return "bg-amber-500 text-white";
      return "bg-blue-500 text-white";
    }

    if (!hasEquipment) return "bg-red-100 text-red-600";
    if (!hasDates) return "bg-amber-100 text-amber-600";

    return "bg-gray-100 text-gray-500 group-hover:bg-blue-100 group-hover:text-blue-600";
  };

  const getTitleColor = () => {
    if (isHovered) {
      if (!hasEquipment) return "text-red-700";
      if (!hasDates) return "text-amber-700";
      return "text-blue-700";
    }
    return "text-gray-800";
  };

  const getChevronStyle = () => {
    if (isHovered) {
      if (!hasEquipment) return "text-red-500 translate-x-1";
      if (!hasDates) return "text-amber-500 translate-x-1";
      return "text-blue-400 translate-x-1";
    }

    let baseColor = "text-gray-300 group-hover:translate-x-1";
    if (!hasEquipment)
      return `text-red-300 group-hover:text-red-400 ${baseColor}`;
    if (!hasDates)
      return `text-amber-300 group-hover:text-amber-400 ${baseColor}`;

    return `group-hover:text-gray-400 ${baseColor}`;
  };

  return (
    <div
      ref={itemRef}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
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
          {!hasEquipment ? (
            <AlertCircle size={20} />
          ) : !hasDates ? (
            <CalendarOff size={20} />
          ) : (
            <MapPin size={20} />
          )}
        </div>

        <div className="flex flex-col flex-1 min-w-0">
          <h3
            className={`text-sm font-bold leading-tight mb-1 wrap-break-word ${getTitleColor()}`}
          >
            {measureName}
          </h3>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
            {!hasEquipment ? (
              <span
                className={`font-medium ${
                  isHovered ? "text-red-700" : "text-red-600"
                }`}
              >
                Aucun équipement
              </span>
            ) : (
              <>
                {displayEquipmentName && (
                  <span className="text-gray-400 border-r border-gray-300 pr-2 mr-0">
                    {displayEquipmentName}
                  </span>
                )}

                <div className="flex items-center gap-1 whitespace-nowrap">
                  <Box size={12} />
                  <span>{measure.equipmentCount}</span>
                </div>

                {!hasDates && (
                  <span
                    className={`ml-1 font-medium flex items-center gap-1 ${
                      isHovered ? "text-amber-700" : "text-amber-600"
                    }`}
                  >
                    {hasNoDates ? "Aucune date" : "Une date manquante"}
                  </span>
                )}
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
            ${getChevronStyle()}
        `}
      />
    </div>
  );
}
