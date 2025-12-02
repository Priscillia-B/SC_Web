import { baseUrl } from "../apiUrl.js";
import { Equipement } from "./types.js";

export async function login(username, password) {
  const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ username, password }),
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }

  const data = await res.json();
  return data;
}

export async function logout() {
  const res = await fetch(`${baseUrl}/api/v1/auth/logout`, {
    method: "POST",
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  return true;
}

export async function change_password(newPassword) {
  const res = await fetch(`${baseUrl}/api/v1/users/me/change-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ password: newPassword }),
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }
  const data = await res.json();
  return data;
}

export async function is_logged_in() {
  const res = await fetch(`${baseUrl}/api/v1/users/me`, {
    credentials: "include",
  });
  if (!res.ok) {
    return false;
  }
  const data = await res.json();
  return data;
}

export async function get_equipements() {
  const res = await fetch(`${baseUrl}/api/v1/security/equipments`, {
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const data = await res.json();

  return data.map((e) => new Equipement(e.id, e.name, e.description));
}

export async function get_projects() {
  const res = await fetch(`${baseUrl}/api/v1/projects`, {
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const data = await res.json();
  return data;
}

export async function get_projects_by_id(id) {
  const res = await fetch(`${baseUrl}/api/v1/projects/${id}`, {
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }
  const data = await res.json();
  return data;
}

export async function create_project(data) {
  const res = await fetch(`${baseUrl}/api/v1/projects`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }

  const newProject = await res.json();
  return newProject;
}

export async function update_project(id, data) {
  const res = await fetch(`${baseUrl}/api/v1/projects/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }

  const updatedProject = await res.json();
  return updatedProject;
}

export async function delete_project(id) {
  const res = await fetch(`${baseUrl}/api/v1/projects/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }
  return true;
}

export async function get_measures() {
  const res = await fetch(`${baseUrl}/api/v1/security/measures`, {
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }
  const data = await res.json();
  return data;
}

export async function get_measures_by_id(id) {
  const res = await fetch(`${baseUrl}/api/v1/security/measures/${id}`, {
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }
  const data = await res.json();
  return data;
}

export async function create_measure(data) {
  const res = await fetch(`${baseUrl}/api/v1/security/measures`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }

  const newProject = await res.json();
  return newProject;
}

export async function update_measures(id, dataToUpdate) {
  const url = `${baseUrl}/api/v1/security/measures/${id}`;

  try {
    const res = await fetch(url, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dataToUpdate),
      credentials: "include",
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(
        `Erreur API (${res.status} ${res.statusText}): ${errorText}`
      );
    }

    const updatedData = await res.json();
    return updatedData;
  } catch (error) {
    console.error(`Erreur lors de la mise à jour de la mesure ${id}:`, error);
    throw error;
  }
}

export async function delete_measure(id) {
  const res = await fetch(`${baseUrl}/api/v1/security/measures/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }
  return true;
}

export async function start() {
  const res = await fetch(`${baseUrl}/api/v1/mobile/start`, {
    credentials: "include",
  });

  const data = await res.json();

  if (!res.ok) {
    const msg = data.error || data.msg || JSON.stringify(data);

    if (!msg.includes("Import server is already running")) {
      throw new Error(`Erreur API: ${msg}`);
    }

    console.log("Serveur déjà en cours d'exécution, on continue...");
    return null;
  }

  return data;
}

export async function stop() {
  const res = await fetch(`${baseUrl}/api/v1/mobile/stop`, {
    credentials: "include",
  });

  const data = await res.json();

  if (!res.ok) {
    const msg = data.error || data.msg || JSON.stringify(data);

    if (!msg.includes("Import server is not running")) {
      throw new Error(`Erreur API: ${msg}`);
    }

    console.log("Serveur n'est pas en cours d'exécution, on continue...");
    return null;
  }

  return data;
}

export async function import_qrcode(projectId) {
  const res = await fetch(`${baseUrl}/api/v1/mobile/qrcode/${projectId}`, {
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const data = await res.json();

  return data;
}

export async function export_excel(projectId) {
  const res = await fetch(
    `${baseUrl}/api/v1/projects/${projectId}/export/xlsx`,
    {
      headers: {
        Accept:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
      credentials: "include",
    }
  );

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const blob = await res.blob();

  return blob;
}

export async function export_pdf(projectId) {
  const params = new URLSearchParams({
    includeTeams: "true",
    includeMeasures: "true",
    includeMap: "true",
  });
  // pour le moment on met tout à true puisqu'on gère pas encore côté front les options d'export
  const url = `${baseUrl}/api/v1/projects/${projectId}/export/pdf?${params.toString()}`;
  const res = await fetch(url, {
    headers: {
      Accept: "application/pdf",
    },
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const blob = await res.blob();

  return blob;
}

export async function get_people() {
  const res = await fetch(`${baseUrl}/api/v1/people`, {
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }
  const data = await res.json();
  return data;
}

export async function create_people(personData) {
  const res = await fetch(`${baseUrl}/api/v1/people`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(personData),
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }

  const newPerson = await res.json();
  return newPerson;
}

export async function update_people(id, dataToUpdate) {
  const res = await fetch(`${baseUrl}/api/v1/people/${id}`, {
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

export async function delete_people(id) {
  const res = await fetch(`${baseUrl}/api/v1/people/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }
  return true;
}

export async function create_geometrie(data) {
  const res = await fetch(`${baseUrl}/api/v1/geometries`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }

  const newProject = await res.json();
  return newProject;
}

export async function update_geometrie(id, dataToUpdate) {
  const url = `${baseUrl}/api/v1/geometries/${id}`;
  try {
    const res = await fetch(url, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dataToUpdate),
      credentials: "include",
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(
        `Erreur API (${res.status} ${res.statusText}): ${errorText}`
      );
    }

    const updatedData = await res.json();
    return updatedData;
  } catch (error) {
    console.error(
      `Erreur lors de la mise à jour de la géométrie ${id}:`,
      error
    );
    throw error;
  }
}

export async function delete_geometrie(id) {
  const res = await fetch(`${baseUrl}/api/v1/geometries/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }
}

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

// Ajouter un membre à une équipe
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

export async function get_images_by_measure(measureId) {
  const res = await fetch(
    `${baseUrl}/api/v1/security/measures/${measureId}/images`,
    { credentials: "include" }
  );

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }
  const data = await res.json();
  return data;
}

export async function upload_image(img) {
  const res = await fetch(`${baseUrl}/api/v1/images`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(img),
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }

  const updatedData = await res.json();
  return updatedData;
}

export async function delete_image(id) {
  const res = await fetch(`${baseUrl}/api/v1/images/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }
  return true;
}
