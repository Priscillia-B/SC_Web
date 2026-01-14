import { baseUrl } from "../../apiUrl.js";
import { get_projects_by_id } from "./projectsApi.js";

export async function delete_team(id) {
  const res = await fetch(`${baseUrl}/api/v1/teams/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }
  return true;
}

export async function delete_all_teams(projectId) {
  const project = await get_projects_by_id(projectId);
  const teams = project.teams || [];

  teams.forEach(async (team) => {
    await delete_team(team.id);
  });

  return true;
}

export async function add_member_to_team(teamId, personId) {
  const res = await fetch(`${baseUrl}/api/v1/teams/${teamId}/add-member`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ personId }),
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const updatedTeam = await res.json();
  return updatedTeam;
}

// Supprimer un membre d'une équipe
export async function remove_member_from_team(teamId, personId) {
  const res = await fetch(`${baseUrl}/api/v1/teams/${teamId}/remove-member`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ personId }),
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const updatedTeam = await res.json();
  return updatedTeam;
}

export async function create_team(teamData) {
  const res = await fetch(`${baseUrl}/api/v1/teams`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(teamData),
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }

  const newTeam = await res.json();
  return newTeam;
}

export async function update_team(id, dataToUpdate) {
  const res = await fetch(`${baseUrl}/api/v1/teams/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(dataToUpdate),
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }

  const updatedData = await res.json();
  return updatedData;
}

export async function get_teams_by_id(id) {
  const res = await fetch(`${baseUrl}/api/v1/teams/${id}`, {
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }
  const data = await res.json();
  return data;
}

export async function get_next_team_number(projectId) {
  const res = await fetch(`${baseUrl}/api/v1/teams/get-next-number/${projectId}`, {
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }
  return await res.json();
}
