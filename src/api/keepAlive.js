import { baseUrl } from "../../apiUrl.js";

export const keep_alive = async () => {
    const url = `${baseUrl}/api/keepalive`;
    
    const res = await fetch(url, {
      credentials: "include",
    });
  
    if (!res.ok) {
      const msg = await res.text();
      throw new Error(`Erreur API: ${msg}`);
    }
  };
  