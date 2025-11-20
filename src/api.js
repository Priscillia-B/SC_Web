import { baseUrl } from "../apiUrl.js";
import { Equipement } from "./types.js";

export async function get_equipements() {
  const res = await fetch(`${baseUrl}/api/v1/security/equipments`);

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const data = await res.json();

  return data.map((e) => new Equipement(e.id, e.name, e.description));
}

export async function get_projects() {
  const res = await fetch(`${baseUrl}/api/v1/projects`);

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const data = await res.json();
  return data;
}

export async function get_projects_by_id(id) {
  const res = await fetch(`${baseUrl}/api/v1/projects/${id}`);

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
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }

  const newProject = await res.json();
  return newProject;
}

export async function get_measures() {
  const res = await fetch(`${baseUrl}/api/v1/security/measures`);

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }
  const data = await res.json();
  return data;
}

export async function get_measures_by_id(id) {
  const res = await fetch(`${baseUrl}/api/v1/security/measures/${id}`);

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }
  const data = await res.json();
  return data;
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

export async function start() {
  const res = await fetch(`${baseUrl}/api/v1/importer/start`);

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
  const res = await fetch(`${baseUrl}/api/v1/importer/stop`);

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
  const res = await fetch(`${baseUrl}/api/v1/importer/qrcode/${projectId}`);

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const data = await res.json();

  return data;

}

export async function export_excel(projectId) {
  const res = await fetch(`${baseUrl}/api/v1/projects/${projectId}/export/xlsx`, {
    headers: {
      'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    }
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const blob = await res.blob();

  return blob;
}


export async function export_pdf(projectId) {
  // const res = await fetch(`${baseUrl}/api/v1/projects/${projectId}/export/xlsx`, {
  //   headers: {
  //     'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  //   }
  // });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const blob = await res.blob();

  return blob;

}

export async function get_images_by_measure(measureId) {
  const res = await fetch(`${baseUrl}/api/v1/security/measures/${measureId}/images`);
  
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }
  const data = await res.json();
  return data;
}
