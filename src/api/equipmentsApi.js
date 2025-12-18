import { baseUrl } from "../../apiUrl.js";

export async function create_equipment(data) {
  const res = await fetch(`${baseUrl}/api/v1/security/equipments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({...data, isPolyline: false}),
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }

  const equipment = await res.json();
  return equipment;
}

export async function update_equipment(id, data) {
  const res = await fetch(`${baseUrl}/api/v1/security/equipments/${id}`, {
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

  const equipment = await res.json();
  return equipment;
}

export async function delete_equipment(id) {
  const res = await fetch(`${baseUrl}/api/v1/equipments/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }
  return true;
}
