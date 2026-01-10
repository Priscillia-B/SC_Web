import { useState, useEffect } from "react";
import {
  Check,
  X,
  Plus,
  MousePointer,
  Trash2,
  Pencil,
  Shapes,
  Route,
  AlertCircle,
} from "lucide-react";
import EquipmentPanel from "./EquipmentPanel";
import GeometryPanel from "./GeometryPanel";
import PathPanel from "./PathPanel";
import { errorPopUp } from "../../../utils/notify";
import {
  formatDateForInput,
  formatDateToDisplay,
} from "../../../utils/conversion";

const MODE_LABELS = {
  measure: "Ajout de points à sécuriser",
  polygon: "Dessin de zone",
  line: "Dessin de ligne",
  point: "Ajout de point d'attention",
  trash: "Mode suppression",
  edit: "Mode édition : Sélectionnez un objet",
  path: "Ajout d'un parcours",
};

const TOOLS = [
  { id: "mouse", icon: MousePointer },
  { id: "edit", icon: Pencil },
  { id: "trash", icon: Trash2 },
  { id: "separator", icon: "" },
  { id: "measure", icon: Plus },
  { id: "path", icon: Route },
  { id: "geometry_group", icon: Shapes },
  { id: "point", icon: AlertCircle },
];

export default function ToolBox({
  project,
  activeMode,
  onSetMode,
  onValidateDrawing,
  onClearDrawing,
  onUpdateShape,
  onColorChange,
  editingShape,
  equipments = [],
  selectedEquipment,
  setSelectedEquipment,
  isDrawingLine,
  isEditingMeasure,
}) {
  const initialGeoConfig = {
    type: "polygon",
    name: "",
    color: "#3388ff",
  };

  const initialPathConfig = {
    name: "",
    color: "#3388ff",
    startDate: formatDateForInput(project?.beginsAt),
    slowestSpeed: "2.5",
    fastestSpeed: "6.0",
  };

  // Configuration pour les géométries classiques
  const [geoConfig, setGeoConfig] = useState(initialGeoConfig);

  // Configuration pour le mode parcours
  const [pathConfig, setPathConfig] = useState(initialPathConfig);

  const isCreatingGeometry =
    activeMode === "polygon" || activeMode === "line" || activeMode === "point";
  const isCreatingPath = activeMode === "path";
  const isEditingGeometry =
    activeMode === "edit" && editingShape && !isEditingMeasure;

  const isPathEditing = isEditingGeometry && editingShape?.isPath;
  const isClassicEditing = isEditingGeometry && !editingShape?.isPath;

  useEffect(() => {
    if (onColorChange) {
      onColorChange(geoConfig.color);
    }
    if (onUpdateShape && (isCreatingGeometry || isEditingGeometry)) {
      // Ne pas changer le type si on est en mode édition (le type vient de l'objet édité)
      const updates = {
        fillColor: geoConfig.color,
        comment: geoConfig.name,
      };

      // Ajouter le type seulement si on est en création
      if (isCreatingGeometry) {
        updates.type = geoConfig.type;
      }

      onUpdateShape(updates);
    }
  }, [geoConfig, isCreatingGeometry, isEditingGeometry]);

  // Synchronisation création : on clear si on change de type dans le panel géo
  useEffect(() => {
    if (isCreatingGeometry && activeMode !== geoConfig.type) {
      onClearDrawing();
      onSetMode(geoConfig.type);
    }
  }, [geoConfig.type]);

  // Chargement des données dans les panels
  useEffect(() => {
    if (isEditingGeometry && editingShape) {
      const color = String(editingShape.fillColor).toLowerCase();

      if (editingShape.isPath) {
        // Path
        setPathConfig({
          name: editingShape.comment || "Parcours",
          color: color,
          startDate:
            editingShape.pathData?.startDate ||
            new Date().toISOString().slice(0, 16),
          slowestSpeed: editingShape.pathData?.slowestSpeed || "2.5",
          fastestSpeed: editingShape.pathData?.fastestSpeed || "6.0",
        });
      } else {
        // Géométrie classique
        setGeoConfig({
          type: editingShape.type || "polygon",
          name: editingShape.comment || "",
          color: color,
        });
      }
    }
  }, [editingShape?.id, isEditingGeometry]);

  // Reset des formulaires quand on quitte les modes création
  useEffect(() => {
    if (!isCreatingGeometry && !isEditingGeometry) {
      setGeoConfig(initialGeoConfig);
    } else if (!isCreatingPath && !isPathEditing) {
      setPathConfig(initialPathConfig);
    }
  }, [activeMode]);

  const handleToolClick = (toolId) => {
    if (toolId === "geometry_group") {
      if (geoConfig.type === "point") {
        setGeoConfig((prev) => ({ ...prev, type: "polygon" }));
        onSetMode("polygon");
      } else {
        onSetMode(geoConfig.type);
      }
    } else if (toolId === "point") {
      setGeoConfig((prev) => ({ ...prev, type: "point" }));
      onSetMode("point");
    } else {
      onSetMode(toolId);
    }
  };

  const validatePath = () => {
    if (
      !pathConfig.startDate ||
      String(pathConfig.slowestSpeed).trim() === "" ||
      String(pathConfig.fastestSpeed).trim() === ""
    ) {
      errorPopUp("La date et les vitesses sont obligatoires.");
      return false;
    }

    // Cohérence des dates
    const start = new Date(pathConfig.startDate);
    const projectStart = new Date(project.beginsAt);
    const projectEnd = new Date(project.endsAt);

    if (start < projectStart || start > projectEnd) {
      errorPopUp(
        `La date de départ doit être comprise entre le ${formatDateToDisplay(
          project.beginsAt
        )} et le ${formatDateToDisplay(project.endsAt)}.`
      );
      return false;
    }

    // Vitesses => 0)
    if (
      parseFloat(pathConfig.slowestSpeed) <= 0 ||
      parseFloat(pathConfig.fastestSpeed) <= 0
    ) {
      errorPopUp("Les vitesses doivent être supérieures à 0 m/s.");
      return false;
    }
    return true;
  };

  const handleGlobalValidate = async () => {
    const isPath = isCreatingPath || isPathEditing;

    if (isPath && !validatePath()) return;

    const options = {
      name: isPath ? pathConfig.name : geoConfig.name,
      fillColor: isPath ? pathConfig.color : geoConfig.color,
      pathData: isPath ? pathConfig : null,
      startDate: isPath ? pathConfig.startDate : null,
      slowestSpeed: isPath ? pathConfig.slowestSpeed : null,
      fastestSpeed: isPath ? pathConfig.fastestSpeed : null,
    };

    const success = await onValidateDrawing(options);

    if (success) {
      if (isPath) {
        setPathConfig({
          ...initialPathConfig,
        });
      } else {
        setGeoConfig((prev) => ({
          ...initialGeoConfig,
          type: prev.type,
        }));
      }
    }
  };

  const handleGlobalCancel = () => {
    onClearDrawing();
  };

  const showPathPanel = isCreatingPath || isPathEditing;
  const showGeometryPanel = isCreatingGeometry || isClassicEditing;
  const showEquipmentPanel = activeMode === "measure" || isEditingMeasure;

  const showFloatingActions =
    isCreatingGeometry ||
    isCreatingPath ||
    isEditingGeometry ||
    isEditingMeasure ||
    (activeMode === "measure" && isDrawingLine);

  return (
    <div className="absolute bottom-4 left-4 z-1000 flex flex-col gap-2 items-start pointer-events-none">
      {/* Panel de sélection des équipements */}
      {showEquipmentPanel && (
        <EquipmentPanel
          equipments={equipments}
          selectedEquipment={selectedEquipment}
          onSelect={(eq) => {
            setSelectedEquipment(eq);
          }}
          title={isEditingMeasure ? "Modifier le type" : "Type d'équipement"}
        />
      )}

      {/* Panel de configuration des géométries */}
      {showGeometryPanel && (
        <GeometryPanel
          config={geoConfig}
          setConfig={setGeoConfig}
          isEditMode={isEditingGeometry}
        />
      )}

      {/* Panel de configuration d'un parcours */}
      {showPathPanel && (
        <PathPanel
          config={pathConfig}
          setConfig={setPathConfig}
          project={project}
        />
      )}

      {activeMode !== "mouse" && (
        <div className="bg-blue-600 text-white px-4 py-2 rounded-full text-xs font-semibold shadow-lg border border-white/20 pointer-events-auto ml-1 flex items-center gap-2">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
          {activeMode === "edit"
            ? editingShape
              ? "Edition en cours"
              : "Sélectionnez un élément"
            : MODE_LABELS[activeMode]}
        </div>
      )}

      <div className="flex gap-2 pointer-events-auto">
        <div className="bg-white/90 shadow-2xl p-1.5 rounded-xl flex items-center gap-1">
          {TOOLS.map((tool, index) => {
            if (tool.id === "separator")
              return (
                <div
                  key={`sep-${index}`}
                  className="border-r border-neutral-200 h-6 mx-1"
                ></div>
              );

            const Icon = tool.icon;
            const isActive =
              tool.id === "geometry_group"
                ? activeMode === "polygon" || activeMode === "line"
                : activeMode === tool.id;

            return (
              <button
                key={tool.id}
                onClick={() => handleToolClick(tool.id)}
                className={`w-11 h-11 rounded-lg transition-all flex items-center justify-center cursor-pointer ${
                  isActive
                    ? "bg-blue-500 shadow-md text-white"
                    : "bg-white hover:bg-gray-100 text-gray-700"
                }`}
              >
                <Icon size={20} />
              </button>
            );
          })}
        </div>

        {showFloatingActions && (
          <div className="bg-white/90 shadow-2xl p-1.5 rounded-xl flex gap-1 animate-in fade-in slide-in-from-left-4">
            <button
              onClick={handleGlobalValidate}
              title="Valider"
              className="w-11 h-11 rounded-lg bg-green-50 hover:bg-green-100 text-green-600 flex items-center justify-center transition-colors cursor-pointer shadow-sm"
            >
              <Check size={20} />
            </button>
            <button
              onClick={handleGlobalCancel}
              title="Annuler"
              className="w-11 h-11 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer shadow-sm"
            >
              <X size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
