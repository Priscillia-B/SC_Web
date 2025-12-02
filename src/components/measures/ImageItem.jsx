import { X } from "lucide-react";

export default function ImageItem({ src, onDelete }) {
  return (
    <div className="relative w-28 h-28 group">
      <div className="w-full h-full rounded-xl overflow-hidden shadow-sm border border-gray-200 bg-gray-50">
        <img
          src={src}
          alt="Vignette"
          className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-200"
          onClick={() => window.open(src, "_blank")}
          title="Cliquez pour agrandir"
        />
      </div>

      {/* Suppression*/}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="absolute -top-2 -right-2 bg-red-600 text-white w-6 h-6 flex items-center justify-center rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-red-700 hover:scale-110 z-10 cursor-pointer"
        title="Supprimer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
