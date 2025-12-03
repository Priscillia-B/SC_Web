import { baseUrl } from "../../apiUrl.js";

export async function login(username, password) {
  const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ username, password }),
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }

  const data = await res.json();
  return data;
}

export async function logout() {
  const res = await fetch(`${baseUrl}/api/v1/auth/logout`, {
    method: "POST",
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  return true;
}

export async function change_password(newPassword) {
  const res = await fetch(`${baseUrl}/api/v1/users/me/change-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ password: newPassword }),
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg);
  }
  const data = await res.json();
  return data;
}

export async function is_logged_in() {
  const res = await fetch(`${baseUrl}/api/v1/users/me`, {
    credentials: "include",
  });
  if (!res.ok) {
    return false;
  }
  const data = await res.json();
  return data;
}
