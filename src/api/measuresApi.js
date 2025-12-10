import { baseUrl } from "../../apiUrl.js";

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
    console.error(`Erreur lors de la mise à jour du point à sécuriser ${id}:`, error);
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
