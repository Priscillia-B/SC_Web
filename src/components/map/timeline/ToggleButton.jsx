import { Clock } from "lucide-react";

export default function ToggleButton({ show, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className={`absolute bottom-6 right-4 z-1000 h-11 px-4 rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xl ${
        show
          ? "bg-blue-500 shadow-md text-white"
          : "bg-white hover:bg-gray-100 text-gray-700"
      }`}
      title="Afficher/Masquer la frise chronologique"
    >
      <Clock size={20} />
      <span className="text-sm font-medium">
        {show ? "Masquer la frise" : "Frise chronologique"}
      </span>
    </button>
  );
}
