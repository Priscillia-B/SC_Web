
export const transformToGanttTasks = (project, measures) => {
  if (!project) return [];

  const rawStart =
    project.beginsAt || project.startDate || project.start_date;
  const rawEnd =
    project.endsAt || project.endDate || project.end_date;

  const projectStart = rawStart ? new Date(rawStart) : new Date();
  projectStart.setHours(0, 0, 0, 0);

  const projectEnd = rawEnd
    ? new Date(rawEnd)
    : new Date(new Date().getTime() + 10 * 24 * 60 * 60 * 1000);
  projectEnd.setHours(23, 59, 59, 999);

  return measures.map((m) => {
    let isMissingStart = false;
    let isMissingEnd = false;

    let start;
    if (m.installDate) {
      start = new Date(m.installDate);
    } else {
      start = new Date(projectStart);
      isMissingStart = true;
    }

    let end;
    if (m.uninstallDate) {
      end = new Date(m.uninstallDate);
    } else {
      end = new Date(projectEnd);
      isMissingEnd = true;
    }

    if (end < start) {
      const temp = start;
      start = end;
      end = temp;
    }

    if (start.getTime() === end.getTime()) {
      end = new Date(start.getTime() + 60 * 60 * 1000);
    }

    const count = m.equipmentCount ?? 0;
    const barLabel = (count > 0 ? ` ${count} ` : "") + (m.equipment ? m.equipment.name : "Équipement non défini") ;
    const listLabel = m.title || "Point sans nom";
    
    const missingInstallTeam = !m.installTeam || !m.installTeam.id;
    const missingUninstallTeam = !m.uninstallTeam || !m.uninstallTeam.id;
    const isMissingTeam = missingInstallTeam || missingUninstallTeam;
    const isMissingDate = isMissingStart || isMissingEnd;

    const colorMain = isMissingDate ? "#d97706" : "#2563eb";
   

    return {
      start,
      end,
      name: barLabel,
      measureTitle: listLabel,
      id: m.id,
      type: "task",
      progress: 100,
      isDisabled: false,
      isMissingStart,
      isMissingEnd,
      isMissingTeam,
      missingInstallTeam,
      missingUninstallTeam,
      isWarning: isMissingDate, 
      styles: {
        progressColor: colorMain,
        progressSelectedColor: colorMain, 
        backgroundColor: colorMain,
        backgroundSelectedColor: colorMain, 
      },
    };
  });
};

export const getWeekRangeLabels = (focusDate) => {
  const currentDay = focusDate.getDay();
  const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;
  const startOfWeek = new Date(focusDate);
  startOfWeek.setDate(focusDate.getDate() + distanceToMonday);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  const options = { weekday: "short", day: "numeric", month: "short" };

  const formatDate = (date) => {
    const str = date.toLocaleDateString("fr-FR", options);
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  return {
    start: formatDate(startOfWeek),
    end: formatDate(endOfWeek),
    startObj: startOfWeek,
    endObj: endOfWeek,
  };
};

export const calculateGanttColumnWidth = (viewMode, ViewMode, containerRef, displayedTasks, listWidth = 400) => {
  if (viewMode === ViewMode.Hour) {
    return 60;
  }

  if (!containerRef.current || displayedTasks.length === 0) return 65;

  const containerWidth = containerRef.current.offsetWidth;
  const availableWidth = containerWidth - listWidth;

  let minDate = new Date(displayedTasks[0].start);
  let maxDate = new Date(displayedTasks[0].end);

  // Verifier tous les élements pour trouver les dates min et max
  displayedTasks.forEach((t) => {
    if (t.start < minDate) minDate = new Date(t.start);
    if (t.end > maxDate) maxDate = new Date(t.end);
  });

  let totalUnits = 0;

  if (viewMode === ViewMode.Day) {
    const diffTime = Math.abs(maxDate - minDate);
    totalUnits = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  } else if (viewMode === ViewMode.Week) {
    const diffTime = Math.abs(maxDate - minDate);
    totalUnits = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 7)) + 1;
  } else if (viewMode === ViewMode.Month) {
    const diffTime = Math.abs(maxDate - minDate);
    totalUnits = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30)) + 1;
  }

  if (totalUnits < 1) totalUnits = 1;

  // Calculer la largeur pour remplir l'espace disponible
  const fitWidth = availableWidth / totalUnits;

  let minWidth = 50;
  if (viewMode === ViewMode.Day) minWidth = 70;
  if (viewMode === ViewMode.Week) minWidth = 60;
  if (viewMode === ViewMode.Month) minWidth = 80;

  return Math.max(fitWidth, minWidth);
};

