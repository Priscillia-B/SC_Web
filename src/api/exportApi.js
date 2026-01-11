import { baseUrl } from "../../apiUrl.js";

export async function export_excel(projectId) {
  const res = await fetch(
    `${baseUrl}/api/v1/projects/${projectId}/export/xlsx`,
    {
      headers: {
        Accept:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
      credentials: "include",
    }
  );

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const blob = await res.blob();

  return blob;
}

export async function export_pdf(projectId, includeTeams = true, includeMeasures = true, includeMap = true) {
  const params = new URLSearchParams({
    includeTeams: String(includeTeams),
    includeMeasures: String(includeMeasures),
    includeMap: String(includeMap),
  });
  const url = `${baseUrl}/api/v1/projects/${projectId}/export/pdf?${params.toString()}`;
  const res = await fetch(url, {
    headers: {
      Accept: "application/pdf",
    },
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const blob = await res.blob();

  return blob;
}

export async function export_pdf_by_team(teamId) {
  const url = `${baseUrl}/api/v1/teams/${teamId}/export/planning`;
  const res = await fetch(url, {
    headers: {
      Accept: "application/pdf",
    },
    credentials: "include",
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Erreur API: ${msg}`);
  }

  const blob = await res.blob();

  return blob;
}
