import { baseUrl } from "../../apiUrl.js";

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

export const get_runner_zone = async (id, currentTime) => {
  const url = new URL(`${baseUrl}/api/v1/geometries/${id}/zone-at`);
  if (currentTime) {
    url.searchParams.append('currentTime', currentTime);
  }
  
  const res = await fetch(url.toString(), {
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }
  const data = await res.json();
  return data;
};
