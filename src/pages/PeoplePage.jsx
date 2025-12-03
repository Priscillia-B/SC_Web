import { useState, useEffect } from "react";
import {
  get_people,
  create_people,
  update_people,
  delete_people,
} from "../api/peopleApi.js";
import PeopleMember from "../components/member/PeopleMember.jsx";
import Swal from "sweetalert2";
import { errorPopUp, notify } from "../utils/notify.js";
import { Users, Search } from "lucide-react";

export default function PeoplePage() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    async function getPeople() {
      try {
        const data = await get_people();
        setPeople(data);
      } catch (err) {
        setError(err.message || "Erreur lors du chargement des personnels");
      } finally {
        setLoading(false);
      }
    }

    getPeople();
  }, []);

  const handleAdd = async (newMember) => {
    try {
      const createdMember = await create_people(newMember);
      setPeople([...people, createdMember]);
      notify("Membre ajouté avec succès !");
    } catch {
      errorPopUp("Erreur lors de l'ajout du personnel");
    }
  };

  const handleUpdate = async (updatedMember) => {
    try {
      const updatedPerson = await update_people(
        updatedMember.id,
        updatedMember
      );
      setPeople(
        people.map((member) =>
          member.id === updatedMember.id ? updatedPerson : member
        )
      );
      notify("Informations mises à jour.");
    } catch {
      errorPopUp("Erreur lors de la mise à jour du personnel");
    }
  };

  const handleDelete = (memberId) => {
    Swal.fire({
      title: `Êtes-vous sûr ?`,
      text: "Cette action est irréversible.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Supprimer",
      cancelButtonText: "Annuler",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await delete_people(memberId);
          setPeople(people.filter((member) => member.id !== memberId));
          notify("Personnel supprimé !");
        } catch {
          errorPopUp("Erreur lors de la suppression du personnel");
        }
      }
    }); 
  };


  const filteredPeople = people.filter((member) => {
    const term = searchTerm.toLowerCase();
    return (
      member.firstname.toLowerCase().includes(term) ||
      member.lastname.toLowerCase().includes(term) ||
      member.email.toLowerCase().includes(term)
    );
  });

  if (loading) {
    return (
      <div className="flex w-full h-full items-center justify-center text-gray-500">
        Chargement...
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
    <div className="w-full h-full flex flex-col p-4 md:p-6 bg-gray-50">
      <div className="w-full max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-200 shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-lg text-blue-600 shadow-sm">
            <Users size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Gestion des Personnels
            </h1>
            <p className="text-gray-500 text-sm">
              Gérez les membres de l'équipe
            </p>
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Rechercher un membre..."
            className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-shadow bg-white text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto w-full">
        <div className="w-full max-w-6xl mx-auto flex flex-col gap-3 pb-8">
          {filteredPeople.length > 0 ? (
            filteredPeople.map((member) => (
              <PeopleMember
                key={member.id}
                member={member}
                handleDelete={handleDelete}
                handleUpdate={handleUpdate}
              />
            ))
          ) : (
            <div className="text-center text-gray-400 py-10">
              {searchTerm
                ? "Aucun membre ne correspond à votre recherche."
                : "Aucun membre pour le moment."}
            </div>
          )}

          {!searchTerm && <PeopleMember isNew={true} handleAdd={handleAdd} />}
        </div>
      </div>
    </div>
  );
}
