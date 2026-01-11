import { Save, Calendar, Type, FileText, PencilLine } from "lucide-react";
import { update_project } from "../../api/projectsApi.js";
import { notify } from "../../utils/notify.js";
import { errorPopUp } from "../../utils/notify.js";
import { INPUT_STYLE, LABEL_STYLE, BTN_STYLE } from "../../utils/style";

export default function ProjectForm({ project, onUpdate }) {
  const formatDateForInput = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60 * 1000);
    return localDate.toISOString().slice(0, 16);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const name = e.target.name.value;
      const beginsAt = e.target.beginsAt.value;
      const endsAt = e.target.endsAt.value;
      const description = e.target.description.value;

      const beginsAtISO = new Date(beginsAt).toISOString();
      const endsAtISO = new Date(endsAt).toISOString();

      if (beginsAtISO >= endsAtISO) {
        errorPopUp("La date de début doit être antérieure à la date de fin.");
        return false;
      }

      const payload = {
        name,
        beginsAt: beginsAtISO,
        endsAt: endsAtISO,
        description,
      };

      await update_project(project.id, payload);

      if (onUpdate) {
        onUpdate(payload);
      }

      notify("Événement mis à jour !");
    } catch (error) {
      console.error("Error updating project:", error);
      errorPopUp("Impossible de mettre à jour l'événement");
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 h-full flex flex-col">
      <h2 className="text-xl font-bold text-gray-800 mb-5 flex items-center gap-2">
        <PencilLine size={24} />
        Informations de l'événement
      </h2>

      <form onSubmit={handleSave} className="space-y-6 flex-1">
        <div>
          <label htmlFor="name" className={LABEL_STYLE}>
            <Type size={16} className="text-blue-500" />
            Nom de l'événement
          </label>
          <input
            type="text"
            id="name"
            name="name"
            defaultValue={project.name}
            required
            className={INPUT_STYLE}
            placeholder="Ex: Refonte du site web..."
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="beginsAt" className={LABEL_STYLE}>
              <Calendar size={16} className="text-blue-500" />
              Date de début
            </label>
            <input
              type="datetime-local"
              id="beginsAt"
              name="beginsAt"
              required
              defaultValue={formatDateForInput(project.beginsAt)}
              className={INPUT_STYLE}
            />
          </div>
          <div>
            <label htmlFor="endsAt" className={LABEL_STYLE}>
              <Calendar size={16} className="text-blue-500" />
              Date de fin
            </label>
            <input
              type="datetime-local"
              id="endsAt"
              name="endsAt"
              required
              defaultValue={formatDateForInput(project.endsAt)}
              className={INPUT_STYLE}
            />
          </div>
        </div>
        <div>
          <label htmlFor="description" className={LABEL_STYLE}>
            <FileText size={16} className="text-blue-500" />
            Description
          </label>
          <textarea
            id="description"
            name="description"
            defaultValue={project.description}
            className={`${INPUT_STYLE} h-40 resize-none`}
            placeholder="Décrivez les objectifs et le contexte de l'événement..."
          />
        </div>

        <div className="pt-2">
          <button type="submit" className={BTN_STYLE}>
            <Save size={20} />
            Sauvegarder les modifications
          </button>
        </div>
      </form>
    </div>
  );
}
