import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { useState } from "react";
import { MapPin, Activity } from "lucide-react";

const MySwal = withReactContent(Swal);

// Internal component to manage form state and UI
const FormContent = ({
  initialName,
  initialDescription,
  initialIsPolyline,
}) => {
  // Use state to manage the type selection strictly
  const [isPolyline, setIsPolyline] = useState(initialIsPolyline);

  return (
    <div className="flex flex-col gap-5 text-left">
      <div>
        <label className="font-semibold text-gray-700">
          Nom <span className="text-red-500">*</span>
        </label>
        <input
          id="name"
          placeholder="Nom..."
          defaultValue={initialName}
          className="swal2-input w-full! m-0! mt-1! px-2! text-base!"
        />
      </div>

      <div>
        <label className="font-semibold text-gray-700">
          Type <span className="text-red-500">*</span>
        </label>
        <select
          id="isPolyline"
          className="swal2-select w-full! m-0! mt-1! text-sm! h-10! border border-gray-300 rounded"
          value={isPolyline ? "true" : "false"}
          onChange={(e) => setIsPolyline(e.target.value === "true")}
        >
          <option value="false">Point</option>
          <option value="true">Ligne</option>
        </select>
      </div>

      {isPolyline && (
        <div
          id="lengthContainer"
          className="animate-in fade-in slide-in-from-top-2 duration-200"
        >
          <label className="font-semibold text-gray-700">
            Longueur (en mètres) <span className="text-red-500">*</span>
          </label>
          <input
            id="length"
            type="text"
            inputMode="decimal"
            placeholder="Ex: 1,5"
            className="swal2-input w-full! m-0! mt-1! px-2! text-base!"
          />
        </div>
      )}

      <div>
        <label className="font-semibold text-gray-700">Description</label>
        <textarea
          id="description"
          placeholder="Description (Optionnel)"
          defaultValue={initialDescription}
          className="swal2-textarea w-full! m-0! h-24! mt-1! px-2! text-base!"
        />
      </div>
    </div>
  );
};

export default async function EquipementForm({
  title,
  name = "",
  description = "",
  isPolyline = false,
}) {
  const { value: formValues } = await MySwal.fire({
    title: title,
    html: (
      <FormContent
        initialName={name}
        initialDescription={description}
        initialIsPolyline={isPolyline}
      />
    ),
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: "Sauvegarder",
    cancelButtonText: "Annuler",
    preConfirm: () => {
      const nameInput = document.getElementById("name");
      const descriptionInput = document.getElementById("description");
      const typeInput = document.getElementById("isPolyline");
      const lengthInput = document.getElementById("length");

      const name = nameInput ? nameInput.value.trim() : "";
      const description = descriptionInput ? descriptionInput.value.trim() : "";
      const isPolyline = typeInput ? typeInput.value === "true" : false;

      let length = null;
      if (isPolyline && lengthInput) {
        const rawValue = lengthInput.value.trim();
        if (rawValue.includes(".")) {
          Swal.showValidationMessage(
            "Veuillez utiliser une virgule pour les décimales"
          );
          return false;
        }
        length = parseFloat(rawValue.replace(",", "."));
      }

      if (!name) {
        Swal.showValidationMessage("Le nom est obligatoire");
        return false;
      }

      if (isPolyline && (isNaN(length) || length < 0)) {
        Swal.showValidationMessage("Veuillez entrer une longueur valide");
        return false;
      }

      return { name, description, isPolyline, length };
    },
  });

  return formValues || null;
}
