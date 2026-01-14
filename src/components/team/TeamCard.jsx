import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import {
  get_teams_by_id,
  add_member_to_team,
  remove_member_from_team,
} from "../../api/teamsApi.js";
import TeamHeader from "./TeamHeader.jsx";
import TeamMemberList from "./TeamMemberList.jsx";
import { errorPopUp, notify } from "../../utils/notify.js";

export default function TeamCard({
  team,
  availablePeople,
  handleDeleteTeam,
  handleUpdateTeamMembers,
  allTeams,
  projectName,
}) {
  const [members, setMembers] = useState(team.members || []);
  const [loadingMembers, setLoadingMembers] = useState(false);

  // Charger les membres au montage
  useEffect(() => {
    if (!team?.id) return;
    setLoadingMembers(true);
    get_teams_by_id(team.id)
      .then((details) => {
        const fetchedMembers = details.members || [];
        setMembers(fetchedMembers);
        // On met à jour le parent pour que les données soient synchro
        handleUpdateTeamMembers(team.id, {
          ...details,
          members: fetchedMembers,
        });
      })
      .catch(() => setMembers([]))
      .finally(() => setLoadingMembers(false));
  }, [team.id]);

  // Logique d'ajout de membre
  const onAddMember = async (personId) => {
    try {
      const newMember = availablePeople.find((p) => p.id === personId);
      await add_member_to_team(team.id, personId);

      const updatedMembers = [...members, newMember];
      setMembers(updatedMembers);
      handleUpdateTeamMembers(team.id, { ...team, members: updatedMembers });

      notify(`${newMember.firstname} a été ajouté !`);
    } catch {
      errorPopUp("Impossible d'ajouter un membre.");
    }
  };

  // Logique de suppression de membre
  const onRemoveMember = (personId, personName) => {
    Swal.fire({
      title: `Retirer ${personName} ?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Retirer",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#d33",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await remove_member_from_team(team.id, personId);
          const updatedMembers = members.filter((m) => m.id !== personId);
          setMembers(updatedMembers);
          handleUpdateTeamMembers(team.id, {
            ...team,
            members: updatedMembers,
          });

          notify(`${personName} a été retiré !`);
        } catch {
          errorPopUp("Impossible de retirer le membre");
        }
      }
    });
  };

  // Callback quand le header met à jour le nom ou numéro
  const onHeaderUpdate = (updatedData) => {
    handleUpdateTeamMembers(team.id, updatedData);
  };

  return (
    <div
      className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition duration-300 flex flex-col"
      data-testid={`team-card-${team.name}`}
    >
      <TeamHeader
        team={team}
        allTeams={allTeams}
        onUpdate={onHeaderUpdate}
        onDelete={handleDeleteTeam}
        projectName={projectName}
      />

      <TeamMemberList
        members={members}
        availablePeople={availablePeople}
        onAddMember={onAddMember}
        onRemoveMember={onRemoveMember}
        loading={loadingMembers}
      />
    </div>
  );
}
