import { useState, useEffect } from "react";
import { Pencil, Check, X } from "lucide-react";

export default function EditableField({
  value,
  onSave,
  type = "text",
  label = "",
  className = "",
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [currentValue, setCurrentValue] = useState(value);


  useEffect(() => {
    setCurrentValue(value);
  }, [value]);

  const handleValidate = async () => {
    // On attend que la sauvegarde soit confirmée
    const success = await onSave(currentValue);
    if (success) {
      setIsEditing(false);
    } else {
      setCurrentValue(value); // Reset en cas d'erreur
    }
  };

  const handleCancel = () => {
    setCurrentValue(value);
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleValidate();
    }
    if (e.key === "Escape") {
      e.preventDefault();
      handleCancel();
    }
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-1 border border-indigo-400 rounded-md p-1 bg-white shadow-sm">
        {label && <span className="text-xl font-bold mr-1 text-gray-600">{label}</span>}
        <input
          type={type}
          value={currentValue}
          onChange={(e) => setCurrentValue(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
          className={`text-xl font-bold focus:outline-none bg-transparent ${
            type === "number" ? "w-20 text-center" : "w-full"
          }`}
        />
     <div className="flex items-center gap-1 pr-1">
          <button
            onClick={handleValidate}
            className="p-1.5 rounded-md text-green-600 hover:text-green-700 hover:bg-green-100 transition-colors cursor-pointer flex items-center justify-center"
            title="Valider"
          >
            {/* size=20 assure la même taille, strokeWidth=3 les rend bien visibles */}
            <Check size={20} strokeWidth={3} />
          </button>
          
          <button
            onClick={handleCancel}
            className="p-1.5 rounded-md text-red-600 hover:text-red-700 hover:bg-red-100 transition-colors cursor-pointer flex items-center justify-center"
            title="Annuler"
          >
            <X size={20} strokeWidth={3} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <h2 className="text-2xl font-bold text-indigo-700 flex items-center">
        {label}
        {value}
      </h2>
      <Pencil
        size={18}
        className="text-gray-400 hover:text-indigo-600 cursor-pointer transition"
        onClick={() => {
          setCurrentValue(value); 
          setIsEditing(true);
        }}
        title="Modifier"
      />
    </div>
  );
}