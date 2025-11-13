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
  return data.map(
    (e) => new Equipement(e.id, e.name, e.description)
  );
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

export async function get_measures() {
  const res = await fetch(`${baseUrl}/api/v1/security/measures`);
  
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }
  const data = await res.json();
  return data;
}