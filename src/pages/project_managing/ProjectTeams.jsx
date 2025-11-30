import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { PlusCircleIcon } from "lucide-react";
import TeamCard from "../../components/team/TeamCard.jsx";
import CreateTeamForm from "../../components/team/CreateTeamForm.jsx";

import {
  get_projects_by_id,
  get_people,
  create_team,
  delete_team,
} from "../../api.js";

const MySwal = withReactContent(Swal);


export default function ProjectTeams() {
  const { projectId } = useParams(); 

  const [teams, setTeams] = useState([]);
  const [availablePeople, setAvailablePeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTeamsAndPeople = useCallback(async () => {
    if (!projectId) return;

    try {
      setLoading(true);
      const projectData = await get_projects_by_id(projectId);
      setTeams(projectData.teams || []);

      const allPeopleData = await get_people();
      setAvailablePeople(allPeopleData || []);

      setError(null);
    } catch (err) {
      console.error("Erreur lors du chargement des données:", err);
      setError(
        err.message || "Erreur lors du chargement des équipes ou du personnel."
      );
    } finally {
      setLoading(false);
    }
  }, [projectId]); 

  useEffect(() => {
    fetchTeamsAndPeople();
  }, [fetchTeamsAndPeople]);

  const handleUpdateTeamMembers = useCallback((teamId, updatedTeam) => {
    setTeams((prevTeams) =>
      prevTeams.map((team) => (team.id === teamId ? updatedTeam : team))
    );
  }, []);

  const handleCreateTeam = async (name, number) => {

    if (!projectId) {
      Swal.fire("Erreur", "ID du projet manquant", "error");
      return;
    }

    try {
      const teamData = {
        number: parseInt(number, 10),
        teamName: name,
        projectId: projectId,
      };

      const newTeam = await create_team(teamData);

      setTeams((prev) => [
        ...prev,
        {
          ...newTeam,
          name: newTeam.name || newTeam.teamName || name,
          members: [],
        },
      ]);

      Swal.fire({
        timer: 2000,
        timerProgressBar: true,
        title: "Équipe créée !",
        text: `L'équipe ${name} (N°${number}) a été créée.`,
        icon: "success",
        showConfirmButton: false,
        toast: true,
        position: "top-end",
      });
    } catch (error) {
      Swal.fire(
        "Erreur",
        error.message || "Erreur lors de la création de l'équipe",
        "error"
      );
    }
  };

  const handleShowCreateTeamModal = () => {
    let formData = { number: "", name: "" };

    MySwal.fire({
      title: "Créer une nouvelle Équipe",
      html: (
        <CreateTeamForm
          onUpdate={(data) => {
            formData = data;
          }}
        />
      ),
      showCancelButton: true,
      confirmButtonText: "Créer",
      cancelButtonText: "Annuler",
      didOpen: () => {
        const confirmBtn = MySwal.getConfirmButton();
        if (confirmBtn) {
          confirmBtn.disabled = true;
        }
      },
      preConfirm: () => {
        if (!formData.number || !formData.name) {
          MySwal.showValidationMessage(
            "Veuillez entrer le numéro et le nom de l'équipe."
          );
          return false;
        }

        const newTeamNumber = parseInt(formData.number, 10);
        const isDuplicate = teams.some((team) => team.number === newTeamNumber);

        if (isDuplicate) {
          MySwal.showValidationMessage(
            `Le numéro d'équipe #${newTeamNumber} est déjà utilisé. Veuillez en choisir un autre.`
          );
          return false; 
        }

        return formData;
      },
    }).then((result) => {
      if (result.isConfirmed) {
        handleCreateTeam(result.value.name, result.value.number);
      }
    });
  };

  const handleDeleteTeam = (teamId) => {
    Swal.fire({
      title: "Supprimer l'équipe ?",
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
          await delete_team(teamId);
          setTeams((prev) => prev.filter((team) => team.id !== teamId));

          Swal.fire({
            timer: 2000,
            timerProgressBar: true,
            title: "Supprimée !",
            text: "L'équipe a été supprimée avec succès.",
            icon: "success",
            showConfirmButton: false,
            toast: true,
            position: "top-end",
          });
        } catch (error) {
          Swal.fire(
            "Erreur",
            error.message || "Impossible de supprimer l'équipe.",
            "error"
          );
        }
      }
    });
  };


  if (!projectId) {
     return <p className="text-center text-red-500 p-10">Erreur : Aucun ID de projet trouvé dans l'URL.</p>;
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-xl text-blue-600 font-semibold animate-pulse">
          Chargement des équipes...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-red-500 font-bold text-lg">⚠️ {error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gray-100">
      <h1 className="text-4xl font-extrabold text-center text-gray-800 mb-6">
        Gestion des Équipes du Projet
      </h1>

      <div className="max-w-6xl mx-auto">
        <div className="flex justify-start items-center mb-8">
          <button
            onClick={handleShowCreateTeamModal}
            className="flex items-center gap-2 px-5 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition duration-200 transform hover:-translate-y-0.5 cursor-pointer"
          >
            <PlusCircleIcon className="h-6 w-6" />
            Créer une nouvelle Équipe
          </button>
        </div>

        <div className="flex flex-col gap-6">
          {teams.length === 0 ? (
            <div className="text-center p-10 bg-white rounded-lg shadow-md border border-gray-200"> 
              <p className="text-gray-500 text-lg">
                Aucune équipe trouvée pour ce projet.
              </p>
            </div>
          ) : (
            teams.map((team) => (
              <TeamCard
                key={team.id}
                team={team}
                allTeams={teams}
                availablePeople={availablePeople}
                handleDeleteTeam={handleDeleteTeam}
                handleUpdateTeamMembers={handleUpdateTeamMembers}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}