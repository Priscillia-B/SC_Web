import React from "react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { COLORS } from "../../utils/constant.js";

const MySwal = withReactContent(Swal);

// Ouvre une pop-up pour configurer le nom et la couleur d'une géométrie.
export const GeometryForm = async ({
  title,
  defaultName = "",
  defaultColor = COLORS[0].value,
}) => {
  const { value: formValues } = await MySwal.fire({
    title: title,
    html: (
      <>
        <label className="block text-left font-bold">Nom (Optionnel)</label>
        <input
          id="edit-name"
          className="swal2-input block border border-gray-300 rounded-md"
          placeholder="Nom (Optionnel)"
          defaultValue={defaultName}
        />

        <label className="block text-left font-bold pt-6">Couleur</label>
        <select
          id="edit-color"
          className="swal2-select block border border-gray-300 p-3 rounded-md"
          defaultValue={defaultColor}
        >
          {COLORS.map((c) => (
            <option key={c.value} value={c.value}>
              {c.name}
            </option>
          ))}
        </select>
      </>
    ),
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: "Sauvegarder",
    cancelButtonText: "Annuler",
    preConfirm: () => {
      const nameInput = document.getElementById("edit-name");
      const colorSelect = document.getElementById("edit-color");

      const name = nameInput ? nameInput.value.trim() : "";
      const fillColor = colorSelect ? colorSelect.value : defaultColor;

      return { name, fillColor };
    },
  });

  return formValues || null;
};
