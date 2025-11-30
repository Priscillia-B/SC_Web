import { useState, useEffect } from "react";
import {
  get_people,
  create_people,
  update_people,
  delete_people,
} from "../api.js";
import PeopleMember from "../components/PeopleMember.jsx";
import Swal from "sweetalert2";

export default function PeoplePage() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
    } catch (error) {
      Swal.fire(
        "Erreur",
        error.message || "Erreur lors de l'ajout du personnel",
        "error"
      );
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
    } catch (error) {
      Swal.fire(
        "Erreur",
        error.message || "Erreur lors de la mise à jour du personnel",
        "error"
      );
    }
  };

  const handleDelete = (memberId) => {
    Swal.fire({
      title: `Êtes-vous sûr de vouloir supprimer ce personnel ?`,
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
          Swal.fire({
            title: "Supprimé !",
            text: "Le personnel a été supprimé.",
            icon: "success",
            toast: true,
            position: "top-end",
            timer: 2000,
            timerProgressBar: true,
            showConfirmButton: false,
          });
        } catch (error) {
          Swal.fire(
            "Erreur",
            error.message || "Erreur lors de la suppression du personnel",
            "error"
          );
        }
      }
    });
  };

  if (loading) {
    return <p className="text-center mt-8">Chargement...</p>;
  }

  if (error) {
    return <p className="text-center text-red-500 mt-8">{error}</p>;
  }

  return (
    <div className="h-full flex flex-col items-center bg-gray-100">
      <h1 className="text-4xl text-center mt-8">Gestion des personnels</h1>
      <div className="flex flex-col w-full max-w-4xl p-8">
        {people.map((member, index) => (
          <PeopleMember
            key={index}
            member={member}
            handleDelete={handleDelete}
            handleUpdate={handleUpdate}
          />
        ))}
        <PeopleMember isNew={true} handleAdd={handleAdd} />
      </div>
    </div>
  );
}
