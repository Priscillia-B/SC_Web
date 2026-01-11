import { baseUrl } from "../../apiUrl.js";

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
  const res = await fetch(`${baseUrl}/api/v1/mobile/qrcode/project/${projectId}`, {
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const data = await res.json();

  return data;
}


export async function export_team(teamId) {
  const res = await fetch(`${baseUrl}/api/v1/mobile/qrcode/team/${teamId}`, {
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const data = await res.json();

  return data;
}