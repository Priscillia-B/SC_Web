import { Plus } from "lucide-react";

export default function NewMemberButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-center gap-3 p-6 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50/50 transition-all duration-200 cursor-pointer group"
    >
      <div className="bg-gray-100 p-2 rounded-full group-hover:bg-blue-100 transition-colors duration-200">
        <Plus size={24} />
      </div>
      <span className="font-semibold text-lg">Ajouter un nouveau membre</span>
    </button>
  );
}
