import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export default async function EquipementForm({
  title,
  name = "",
  description = "",
}) {
  const { value: formValues } = await MySwal.fire({
    title: title,
    html: (
      <div className="flex flex-col gap-5 text-left">
        <div>
          <label className="font-semibold text-gray-700">
            Nom <span className="text-red-500">*</span>
          </label>
          <input
            id="name"
            placeholder="Nom..."
            defaultValue={name}
            className="swal2-input w-full! m-0! mt-1! px-2! text-base!"
          />
        </div>

        <div>
          <label className="font-semibold text-gray-700">Description</label>
          <textarea
            id="description"
            placeholder="Description (Optionnel)"
            defaultValue={description}
            className="swal2-textarea w-full! m-0! h-24! mt-1! px-2! text-base!"
          />
        </div>
      </div>
    ),
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: "Sauvegarder",
    cancelButtonText: "Annuler",
    preConfirm: () => {
      const nameInput = document.getElementById("name");
      const descriptionInput = document.getElementById("description");

      const name = nameInput ? nameInput.value.trim() : "";
      const description = descriptionInput ? descriptionInput.value.trim() : "";

      return { name, description };
    },
  });

  return formValues || null;
}
