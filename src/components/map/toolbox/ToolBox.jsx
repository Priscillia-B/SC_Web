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
import { MODES } from "../../../utils/constant.js";

const MODE_LABELS = {
  measure: "Ajout de mesures de sécurité",
  polygon: "Dessin de zone",
  line: "Dessin de ligne",
  point: "Ajout de points d'attention",
  trash: "Mode suppression",
  edit: "Mode édition : Sélectionnez un objet",
  path: "Ajout de parcours",
};

const TOOLS = [
  { id: "mouse", icon: MousePointer, title: "" },
  { id: "edit", icon: Pencil, title: "Edition" },
  { id: "trash", icon: Trash2, title: "Suppression" },
  { id: "separator", icon: "" },
  { id: "measure", icon: Plus, title: "Ajout de mesures de sécurité" },
  { id: "path", icon: Route, title: "Ajout de parcours" },
  { id: "geometry_group", icon: Shapes, title: "Ajout de géométries" },
  { id: "point", icon: AlertCircle, title: "Ajout de points d'attention" },
];

const INITIAL_GEO_CONFIG = {
  type: MODES.POLYGON,
  title: "",
  comment: "",
  color: "#3388ff",
};

const INITIAL_PATH_DEFAULTS = {
  title: "",
  comment: "",
  color: "#3388ff",
  slowestSpeed: 8.0,
  fastestSpeed: 15.0,
};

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
  const [geoConfig, setGeoConfig] = useState(INITIAL_GEO_CONFIG);

  const [pathConfig, setPathConfig] = useState({
    ...INITIAL_PATH_DEFAULTS,
    startDate: formatDateForInput(project?.beginsAt),
  });

  const isCreatingGeometry =
    activeMode === MODES.POLYGON ||
    activeMode === MODES.LINE ||
    activeMode === MODES.POINT;
  const isCreatingPath = activeMode === MODES.PATH;

  const isEditingGeometry =
    activeMode === MODES.EDIT && editingShape && !isEditingMeasure;
  const isPathEditing = isEditingGeometry && editingShape?.isPath;
  const isClassicEditing = isEditingGeometry && !editingShape?.isPath;

  const showPathPanel = isCreatingPath || isPathEditing;
  const showGeometryPanel = isCreatingGeometry || isClassicEditing;
  const showEquipmentPanel = activeMode === MODES.MEASURE || isEditingMeasure;

  // Met à jour la forme sur la carte quand on change les configs
  useEffect(() => {
    if (!showPathPanel && !showGeometryPanel) return;

    const currentConfig = showPathPanel ? pathConfig : geoConfig;

    if (onColorChange) {
      onColorChange(currentConfig.color);
    }

    if (onUpdateShape) {
      const updates = {
        fillColor: currentConfig.color,
        title: currentConfig.title,
        comment: currentConfig.comment,
      };

      if (isCreatingGeometry) {
        updates.type = geoConfig.type;
      }

      if (showPathPanel) {
        updates.pathData = {
          startDate: pathConfig.startDate,
          slowestSpeed: pathConfig.slowestSpeed,
          fastestSpeed: pathConfig.fastestSpeed,
        };
      }

      onUpdateShape(updates);
    }
  }, [
    geoConfig,
    pathConfig,
    showPathPanel,
    showGeometryPanel,
    isCreatingGeometry,
  ]);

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
      const color = (editingShape.fillColor || "#3388ff").toLowerCase();

      if (editingShape.isPath) {
        const rawSlow = editingShape.pathData?.slowestSpeed;
        const rawFast = editingShape.pathData?.fastestSpeed;

        const slowKm =
          rawSlow !== undefined && rawSlow !== null
            ? parseFloat(rawSlow / 1000)
            : 8.0;

        const fastKm =
          rawFast !== undefined && rawFast !== null
            ? parseFloat(rawFast / 1000)
            : 15.0;

        setPathConfig({
          title: editingShape.title || "Parcours",
          comment: editingShape.comment || "",
          color: color,
          startDate:
            editingShape.pathData?.startDate ||
            new Date().toISOString().slice(0, 16),
          slowestSpeed: slowKm,
          fastestSpeed: fastKm,
        });
      } else {
        // Géométrie classique
        setGeoConfig({
          type: editingShape.type || MODES.POLYGON,
          title: editingShape.title || "",
          comment: editingShape.comment || "",
          color: color,
        });
      }
    }
  }, [editingShape?.id, isEditingGeometry]);

  // Reset des formulaires quand on quitte les modes création
  useEffect(() => {
    if (!showGeometryPanel) {
      setGeoConfig(INITIAL_GEO_CONFIG);
    }
    if (!showPathPanel) {
      // On garde les valeurs par défaut définies dans le state initial
      setPathConfig({
        ...INITIAL_PATH_DEFAULTS,
        startDate: formatDateForInput(project?.beginsAt),
      });
    }
  }, [activeMode]);

  const handleToolClick = (toolId) => {
    if (toolId === "geometry_group") {
      if (geoConfig.type === MODES.POINT) {
        setGeoConfig((prev) => ({ ...prev, type: MODES.POLYGON }));
        onSetMode(MODES.POLYGON);
      } else {
        onSetMode(geoConfig.type);
      }
    } else if (toolId === MODES.POINT) {
      setGeoConfig((prev) => ({ ...prev, type: MODES.POINT }));
      onSetMode(MODES.POINT);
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
          project.beginsAt, true
        )} et le ${formatDateToDisplay(project.endsAt, true)}.`
      );
      return false;
    }

    // Vitesses => 0)
    if (
      parseFloat(pathConfig.slowestSpeed) <= 0 ||
      parseFloat(pathConfig.fastestSpeed) <= 0
    ) {
      errorPopUp("Les vitesses doivent être supérieures à 0 km/h.");
      return false;
    }

    // slowestSpeed < fastestSpeed
    if (
      parseFloat(pathConfig.slowestSpeed) > parseFloat(pathConfig.fastestSpeed)
    ) {
      errorPopUp(
        "La vitesse maximale doit être supérieure à la vitesse minimale."
      );
      return false;
    }
    return true;
  };

  const handleGlobalValidate = async () => {
    if (showPathPanel && !validatePath()) return;

    // Convert km/h to m/h
    const speedMinMs = showPathPanel
      ? parseFloat(pathConfig.slowestSpeed) * 1000
      : null;
    const speedMaxMs = showPathPanel
      ? parseFloat(pathConfig.fastestSpeed) * 1000
      : null;

    const options = {
      title: showPathPanel ? pathConfig.title : geoConfig.title,
      comment: showPathPanel ? pathConfig.comment : geoConfig.comment,
      fillColor: showPathPanel ? pathConfig.color : geoConfig.color,
      pathData: showPathPanel ? pathConfig : null,
      startDate: showPathPanel ? pathConfig.startDate : null,
      slowestSpeed: speedMinMs,
      fastestSpeed: speedMaxMs,
    };

    const success = await onValidateDrawing(options);

    if (success) {
      if (showPathPanel) {
        // Reset simple, date reste
        setPathConfig({
          ...INITIAL_PATH_DEFAULTS,
          startDate: formatDateForInput(project?.beginsAt),
        });
      } else {
        setGeoConfig((prev) => ({
          ...INITIAL_GEO_CONFIG,
          type: prev.type,
        }));
      }
    }
  };

  const showFloatingActions =
    showGeometryPanel ||
    showPathPanel ||
    isEditingMeasure ||
    (activeMode === MODES.MEASURE && isDrawingLine);

  return (
    <div className="absolute bottom-4 left-4 z-1000 flex flex-col gap-2 items-start pointer-events-none">
      {/* Panel de sélection des équipements */}
      {showEquipmentPanel && (
        <EquipmentPanel
          equipments={equipments}
          selectedEquipment={selectedEquipment}
          onSelect={setSelectedEquipment}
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

      {/* Bandeau mode actif */}
      {activeMode !== MODES.MOUSE && (
        <div className="bg-blue-600 text-white px-4 py-2 rounded-full text-xs font-semibold shadow-lg border border-white/20 pointer-events-auto ml-1 flex items-center gap-2">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
          {activeMode === MODES.EDIT
            ? editingShape
              ? "Edition en cours"
              : "Sélectionnez un élément"
            : MODE_LABELS[activeMode]}
        </div>
      )}

      <div className="flex gap-2 pointer-events-auto">
        <div className="bg-white/90 shadow-2xl p-1.5 rounded-xl flex items-center gap-1">
          {TOOLS.map((tool, index) => {
            if (tool.id === "separator") {
              return (
                <div
                  key={`sep-${index}`}
                  className="border-r border-neutral-200 h-6 mx-1"
                ></div>
              );
            }

            const Icon = tool.icon;
            const isActive =
              tool.id === "geometry_group"
                ? activeMode === MODES.POLYGON || activeMode === MODES.LINE
                : activeMode === tool.id;

            return (
              <button
                key={tool.id}
                onClick={() => handleToolClick(tool.id)}
                title={tool.title}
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
              onClick={onClearDrawing}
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
