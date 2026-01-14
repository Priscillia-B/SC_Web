import { Gauge, FastForward, Type, Route } from "lucide-react";
import ColorPicker from "./ColorPicker";
import { formatDateForInput } from "../../../utils/conversion";
export default function PathPanel({ config, setConfig, project }) {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let newValue = type === "checkbox" ? checked : value;

    setConfig((prev) => ({ ...prev, [name]: newValue }));
  };

  const limitMin = formatDateForInput(project?.beginsAt);
  const limitMax = formatDateForInput(project?.endsAt);

  return (
    <div className="pointer-events-auto bg-white/90 backdrop-blur-md shadow-2xl p-3 rounded-xl border border-white/20 animate-in fade-in slide-in-from-bottom-4 mb-1 w-72">
      <h3 className="text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-3 px-1 flex items-center gap-2">
        <Route size={12} /> Configuration du parcours
      </h3>

      <div className="space-y-3 px-1">
        {/* Nom */}
        <div>
          <label className="block text-[9px] font-bold text-gray-600 uppercase tracking-tight mb-1.5 flex items-center gap-1">
            <Type size={10} /> Nom du parcours
          </label>
          <input
            type="text"
            name="title"
            value={config.title || ""}
            onChange={handleChange}
            placeholder="Ajouter un nom..."
            className="w-full px-2 py-1.5 text-xs text-gray-700 border border-gray-200 rounded-md outline-none bg-white/50 focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Commentaire */}
        <div>
          <label className="block text-[9px] font-bold text-gray-600 uppercase tracking-tight mb-1.5 flex items-center gap-1">
            <Type size={10} /> Description
          </label>
          <textarea
            name="comment"
            rows={3}
            value={config.comment || ""}
            placeholder="Ajouter une description..."
            onChange={handleChange}
            className="w-full px-2 py-1.5 text-xs text-gray-700 border border-gray-200 rounded-md outline-none bg-white/50 focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        {/* Date avec bornes min/max */}
        <div>
          <label className="block text-[9px] font-bold text-gray-600 uppercase tracking-tight mb-1.5 flex items-center gap-1">
            Départ prévu
            <span className="text-red-500">*</span>
          </label>
          <input
            type="datetime-local"
            name="startDate"
            required
            min={limitMin}
            max={limitMax}
            value={config.startDate}
            onChange={handleChange}
            className="w-full px-2 py-1.5 text-xs text-gray-700 border border-gray-200 rounded-md outline-none bg-white/50 focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-2">
          <div className="flex-1">
            <label className="block text-[9px] font-bold text-gray-600 uppercase tracking-tight mb-1.5 flex items-center gap-1">
              <Gauge size={10} />
              Vit. min (km/h)
              <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="slowestSpeed"
              required
              min="0.1"
              step="0.1"
              value={config.slowestSpeed}
              onChange={handleChange}
              className="w-full px-2 py-1.5 text-xs text-gray-700 border border-gray-200 rounded-md outline-none bg-white/50"
            />
          </div>
          <div className="flex-1">
            <label className="block text-[9px] font-bold text-gray-600 uppercase tracking-tight mb-1.5 flex items-center gap-1">
              <FastForward size={10} />
              Vit. max (km/h)
              <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="fastestSpeed"
              required
              min="0.1"
              step="0.1"
              value={config.fastestSpeed}
              onChange={handleChange}
              className="w-full px-2 py-1.5 text-xs text-gray-700 border border-gray-200 rounded-md outline-none bg-white/50"
            />
          </div>
        </div>

        <ColorPicker
          label="Couleur du tracé"
          selectedColor={config.color}
          onChange={(c) => setConfig((p) => ({ ...p, color: c }))}
        />
      </div>
    </div>
  );
}
