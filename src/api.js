import { baseUrl } from "../apiUrl.js";
import { Equipement } from "./types.js";

export async function get_equipements() {
  const res = await fetch(`${baseUrl}/api/v1/security/equipments`);

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const data = await res.json();

  // Transformer chaque objet JSON en instance de la classe Equipement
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
