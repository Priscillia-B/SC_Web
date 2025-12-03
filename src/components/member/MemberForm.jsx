import { User, Mail, X, Check } from "lucide-react";

export default function MemberForm({ member, isNew, onSave, onCancel }) {
  const inputClass =
    "w-full p-2.5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all";

  return (
    <form className="flex flex-col gap-4" onSubmit={onSave}>
      <div className="flex items-center gap-2 mb-2 text-blue-600 font-medium border-b border-gray-100 pb-2">
        <User size={20} />
        <span>{isNew ? "Nouveau personnel" : "Modifier le personnel"}</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 space-y-1">
          <label
            htmlFor="firstname"
            className="text-xs font-semibold text-gray-500 uppercase ml-1"
          >
            Prénom
          </label>
          <input
            className={inputClass}
            id="firstname"
            name="firstname"
            type="text"
            defaultValue={member?.firstname}
            placeholder="Ex: Thomas"
            required
            autoFocus
          />
        </div>
        <div className="flex-1 space-y-1">
          <label
            htmlFor="lastname"
            className="text-xs font-semibold text-gray-500 uppercase ml-1"
          >
            Nom
          </label>
          <input
            className={inputClass}
            id="lastname"
            name="lastname"
            type="text"
            defaultValue={member?.lastname}
            placeholder="Ex: Anderson"
            required
          />
        </div>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="email"
          className="text-xs font-semibold text-gray-500 uppercase ml-1"
        >
          Email
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Mail size={16} />
          </div>
          <input
            className={`${inputClass} pl-10`}
            id="email"
            name="email"
            type="email"
            defaultValue={member?.email}
            placeholder="adresse@email.com"
            required
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-4 pt-2 border-t border-gray-100">
        <button
          className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 hover:text-gray-900 rounded-lg font-medium transition-colors cursor-pointer"
          onClick={onCancel}
          type="button"
        >
          <X size={18} />
          Annuler
        </button>
        <button
          className="flex items-center gap-2 px-6 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-medium shadow-sm hover:shadow transition-all cursor-pointer"
          type="submit"
        >
          <Check size={18} />
          Enregistrer
        </button>
      </div>
    </form>
  );
}
