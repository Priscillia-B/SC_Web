import { baseUrl } from "../../apiUrl.js";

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
