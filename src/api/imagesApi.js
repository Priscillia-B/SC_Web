import { baseUrl } from "../../apiUrl.js";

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
