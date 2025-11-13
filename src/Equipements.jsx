import { useEffect, useState } from "react";
import NavBar from "./components/NavBar";
import { get_equipements } from "./api.js";

function Equipements() {
  const [equipements, setEquipements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchEquipements() {
      try {
        const data = await get_equipements();
        setEquipements(data);
      } catch (err) {
        setError(err.message || "Erreur lors du chargement des équipements");
      } finally {
        setLoading(false);
      }
    }

    fetchEquipements();
  }, []);

  if (loading) {
    return <p className="text-center mt-8">Chargement...</p>;
  }

  if (error) {
    return <p className="text-center text-red-500 mt-8">{error}</p>;
  }

  return (
    <>
      <NavBar />

      <h1 className="text-4xl text-center mt-8">
        Voici la liste des équipements disponibles
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-8">
        {equipements.map((equipement) => (
          <div key={equipement.id} className="border p-4 rounded-xl shadow hover:shadow-lg transition" >
            <h2 className="text-xl font-semibold">{equipement.name}</h2>
            <p className="text-gray-600 mt-2">{equipement.description}</p>
          </div>
        ))}
      </div>
    </>
  );
}

export default Equipements;
