import { useEffect, useState } from "react";
import { get_equipements } from "../api/projectsApi.js";
import { Wrench, Search, Box, Cone, CirclePlus } from "lucide-react";
import { notify, errorPopUp } from "../utils/notify.js";
import { create_equipment } from "../api/equipmentsApi.js";
import EquipmentForm from "../components/equipments/EquipmentForm.jsx";

export default function Equipements() {
  const [equipements, setEquipements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchEquipements = async () => {
    try {
      const data = await get_equipements();
      setEquipements(data);
    } catch (err) {
      setError(err.message || "Erreur lors du chargement des équipements");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipements();
  }, []);

  const filteredEquipements = equipements.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description &&
        item.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const addEquipment = async () => {
    const formValues = await EquipmentForm({ title: "Ajout d'un équipement" });
    if (formValues) {
      const data = {
        name: formValues.name,
        description: formValues.description,
      };

      try {
        await create_equipment(data);
        notify("Equipement créé !");
        fetchEquipements();
      } catch (e) {
        console.error(e);
        errorPopUp("Création échouée.");
      }
    }
  };

  if (loading) {
    return (
      <div className="flex w-full h-full items-center justify-center text-gray-500">
        Chargement du catalogue...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex w-full h-full items-center justify-center text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col p-4 md:p-6 bg-gray-50 overflow-y-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-gray-200 pb-6">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
            <Wrench size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Catalogue équipements
            </h1>
            <p className="text-gray-500 text-sm">
              Liste du matériel de sécurité disponible
            </p>
          </div>
        </div>

        <div className="flex flex-column gap-4">
          {/* Barre de recherche */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Rechercher..."
               className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-shadow bg-white text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <button
            onClick={addEquipment}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-5 rounded-lg transition-all shadow-sm active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <CirclePlus size={20} />
            <span>Nouvel équipement</span>
          </button>
        </div>
      </div>
      {filteredEquipements.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
          <Box size={48} className="mb-2 opacity-50" />
          <p>Aucun équipement trouvé.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-6">
          {filteredEquipements.map((equipement) => (
            <div
              key={equipement.id}
              className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-200 group flex flex-col"
            >
              <h2 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-blue-700 transition-colors">
                {equipement.name}
              </h2>
              <p className="text-sm text-gray-500 leading-relaxed grow">
                {equipement.description || "Aucune description disponible."}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
