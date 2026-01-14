import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { PlusCircleIcon, Users, Search } from "lucide-react";
import TeamCard from "../../components/team/TeamCard.jsx";
import CreateTeamForm from "../../components/team/CreateTeamForm.jsx";
import { get_projects_by_id } from "../../api/projectsApi.js";
import { get_people } from "../../api/peopleApi.js";
import { get_measures } from "../../api/measuresApi.js";
import { create_team, delete_team } from "../../api/teamsApi.js";
import { errorPopUp, notify } from "../../utils/notify.js";

const MySwal = withReactContent(Swal);

export default function ProjectTeams() {
  // Gestion de l'affichage des équipes du projet
  const { projectId } = useParams();

  const [project, setProject] = useState(null);
  const [teams, setTeams] = useState([]);
  const [availablePeople, setAvailablePeople] = useState([]);
  const [teamCounts, setTeamCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchTeamsAndPeople = useCallback(async () => {
    if (!projectId) return;

    try {
      setLoading(true);
      const [projectData, allMeasures, allPeopleData] = await Promise.all([
        get_projects_by_id(projectId),
        get_measures(),
        get_people(),
      ]);
      
      setProject(projectData);
      setTeams(projectData.teams || []);
      setAvailablePeople(allPeopleData || []);

      // Calculer le nombre d'équipements par équipe
      const counts = {};
      const projectMeasures = allMeasures.filter(m => m.projectId === projectId);
      
      projectMeasures.forEach(m => {
        if (m.installTeamId) {
          counts[m.installTeamId] = (counts[m.installTeamId] || 0) + 1;
        }
        if (m.uninstallTeamId) {
          counts[m.uninstallTeamId] = (counts[m.uninstallTeamId] || 0) + 1;
        }
      });
      setTeamCounts(counts);

      setError(null);
    } catch (err) {
      console.error("Erreur lors du chargement des données:", err);
      setError(
        err.message || "Erreur lors du chargement des équipes ou de l'employé."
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
      errorPopUp("ID de l'événement manquant");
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

      notify(`L'équipe ${name} (N°${number}) a été créée !`);
    } catch {
      errorPopUp("Erreur lors de la création de l'équipe");
    }
  };

  const handleShowCreateTeamModal = () => {
    let formData = { number: "", name: "" };

    MySwal.fire({
      title: "Créer une nouvelle Équipe",
      html: (
        <CreateTeamForm
          projectId={projectId}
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

          notify("Equipe supprimée !");
        } catch {
          errorPopUp("Impossible de supprimer l'équipe.");
        }
      }
    });
  };

  const filteredTeams = teams.filter((team) => {
    // Fonction utilitaire pour normaliser (minuscules + suppression accents)
    const normalize = (str) =>
      str
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    const term = normalize(searchTerm.trim());
    if (!term) return true;
    const teamName = normalize(team.name || team.teamName || "");
    const teamNumber = (team.number || "").toString();
    const membersMatch =
      Array.isArray(team.members) &&
      team.members.some((member) => {
        if (!member) return false;
        const firstName = normalize(member.firstname || "");
        const lastName = normalize(member.lastname || "");
        const fullName = `${firstName} ${lastName}`;

        return (
          firstName.includes(term) ||
          lastName.includes(term) ||
          fullName.includes(term)
        );
      });

    return teamName.includes(term) || teamNumber.includes(term) || membersMatch;
  });

  if (!projectId) {
    return (
      <p className="text-center text-red-500 p-10">
        Erreur : Aucun ID d'événement trouvé dans l'URL.
      </p>
    );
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
        <p className="text-red-500 font-bold text-lg">{error}</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full p-6 mb-16">
      <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-gray-200 pb-6 shrink-0  mx-auto">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
            <Users size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Gestion des Équipes : {project?.name}
            </h1>
            <p className="text-gray-500 text-sm">
              Organisation des membres de l'événement
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Rechercher une équipe..."
              className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-shadow bg-white text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <button
            onClick={handleShowCreateTeamModal}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition duration-200 transform active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <PlusCircleIcon size={20} />
            Créer une Équipe
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col gap-6 ">
          {filteredTeams.map((team) => (
             <TeamCard
               key={team.id}
               team={team}
               allTeams={teams}
               availablePeople={availablePeople}
               handleDeleteTeam={handleDeleteTeam}
               handleUpdateTeamMembers={handleUpdateTeamMembers}
               equipmentCount={teamCounts[team.id] || 0}
               projectName={project?.name}
             />
          ))}
          {filteredTeams.length === 0 && (
            <div className="text-center p-10 bg-white rounded-lg shadow-md border border-gray-200">
              <p className="text-gray-500 text-lg">
                {searchTerm
                  ? "Aucune équipe ne correspond à votre recherche."
                  : "Aucune équipe trouvée pour cet événement."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
