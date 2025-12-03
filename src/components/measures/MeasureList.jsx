import MeasurePopUp from "./MeasurePopUp.jsx";
import { MapPin, Box, ChevronRight, ClipboardList } from "lucide-react";

export default function MeasureList({
  measures,
  onMeasuresUpdated,
  setCenterCoords,
  equipments,
  hoverMeasureId,
}) {
  const showMeasurePopup = MeasurePopUp(equipments, onMeasuresUpdated);

  return (
    <div className="h-full space-y-3 p-1">
      {measures?.length > 0 ? (
        measures.map((measure, index) => {
          const isHovered = hoverMeasureId === measure.id;

          return (
            <div
              key={measure.id}
              onClick={() => showMeasurePopup(measure.id)}
              onMouseEnter={() => setCenterCoords([measure.posX, measure.posY])}
              className={`
                group relative flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-all duration-200 ease-in-out
                ${
                  isHovered
                    ? "bg-blue-50/90 border-blue-200 shadow-md translate-x-1" // Style si survolé sur la MAP
                    : "bg-white/60 border-transparent hover:bg-white hover:border-gray-200 hover:shadow-sm" // Style par défaut
                }
              `}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div
                  className={`
                    shrink-0 w-10 h-10 rounded-lg flex items-center justify-center 
                    ${
                      isHovered
                        ? "bg-blue-500 text-white"
                        : "bg-gray-100 text-gray-500 group-hover:bg-blue-100 group-hover:text-blue-600"
                    }
                    transition-colors duration-200
                `}
                >
                  <MapPin size={20} strokeWidth={2} />
                </div>

                <div className="flex flex-col min-w-0">
                  {/* Nom de l'équipement ou fallback */}
                  <h3
                    className={`text-sm font-bold truncate ${
                      isHovered ? "text-blue-700" : "text-gray-700"
                    }`}
                  >
                    {measure.equipment?.name || `Mesure #${index + 1}`}
                  </h3>

                  {/* Nombre d'unités */}
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Box size={12} />
                    <span>
                      {measure.equipmentCount
                        ? `${measure.equipmentCount} unité(s)`
                        : "Non défini"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Contenu Droite : Flèche discrète */}
              <ChevronRight
                size={16}
                className={`
                    text-gray-300 transition-transform duration-200 
                    ${
                      isHovered
                        ? "text-blue-400 translate-x-1"
                        : "group-hover:text-gray-400 group-hover:translate-x-1"
                    }
                `}
              />
            </div>
          );
        })
      ) : (
        <div className="flex flex-col items-center justify-center h-48 text-center opacity-60">
          <div className="bg-gray-100 p-4 rounded-full mb-3">
            <ClipboardList size={32} className="text-gray-400" />
          </div>
          <p className="text-gray-500 font-medium">Aucune mesure</p>
          <p className="text-xs text-gray-400 mt-1">
            Cliquez sur la carte pour commencer
          </p>
        </div>
      )}
    </div>
  );
}
