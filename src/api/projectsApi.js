import { baseUrl } from "../../apiUrl.js";
import { Equipement } from "../types.js";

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
