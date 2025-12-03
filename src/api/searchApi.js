import { baseUrl } from "../../apiUrl.js";

export async function search_streets(search) {
  const res = await fetch(`${baseUrl}/api/v1/streets/search?q=${search}`, {
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }

  const streets = await res.json();
  return streets;
}
