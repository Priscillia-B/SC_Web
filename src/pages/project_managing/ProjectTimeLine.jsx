import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useParams } from "react-router";
import { History } from "lucide-react";
import { Gantt, ViewMode } from "gantt-task-react";
import "gantt-task-react/dist/index.css";

import { get_projects_by_id, get_equipements } from "../../api/projectsApi.js";
import { get_measures } from "../../api/measuresApi.js";
import MeasurePopUp from "../../components/measures/MeasurePopUp.jsx";
import { errorPopUp } from "../../utils/notify.js";

import CustomTooltip from "../../components/timeline/CustomTooltip.jsx";
import CustomTaskListHeader from "../../components/timeline/CustomTaskListHeader.jsx";
import TimelineLegend from "../../components/timeline/TimelineLegend.jsx";
import CustomTaskListTable, {
  TimelineContext,
} from "../../components/timeline/CustomTaskListTable.jsx";
import TimelineControls from "../../components/timeline/TimelineControls.jsx";

import {
  transformToGanttTasks,
  getWeekRangeLabels,
  calculateGanttColumnWidth,
} from "../../utils/timelineUtils.js";

export default function ProjectTimeline() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [viewMode, setViewMode] = useState(ViewMode.Day);
  const [equipments, setEquipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [focusDate, setFocusDate] = useState(new Date());
  const ganttContainerRef = useRef(null);
  const [dynamicColumnWidth, setDynamicColumnWidth] = useState(65);

  const loadData = useCallback(async () => {
    try {
      const [allMeasures, equipmentsList, projectData] = await Promise.all([
        get_measures(),
        get_equipements(),
        get_projects_by_id(projectId),
      ]);

      setEquipments(equipmentsList);
      setProject(projectData);

      const projectMeasures = allMeasures.filter(
        (m) => m.projectId === projectId
      );

      const ganttTasks = transformToGanttTasks(projectData, projectMeasures);
      setTasks(ganttTasks);
    } catch (error) {
      console.error("Erreur Timeline:", error);
      errorPopUp("Impossible de charger les données.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  //  Logique Affichage / Navigation

  const handleViewChange = (newMode) => {
    setViewMode(newMode);
    if (newMode === ViewMode.Hour && tasks.length > 0) {
      const earliestStart = tasks.reduce(
        (min, t) => (t.start < min ? t.start : min),
        tasks[0].start
      );
      setFocusDate(new Date(earliestStart));
    }
  };

  const handleWeekChange = (direction) => {
    const newDate = new Date(focusDate);
    newDate.setDate(focusDate.getDate() + (direction === "next" ? 7 : -7));
    setFocusDate(newDate);
  };

  const weekRange = getWeekRangeLabels(focusDate);

  const displayedTasks = useMemo(() => {
    if (viewMode !== ViewMode.Hour) return tasks;
    const startOfWeek = new Date(weekRange.startObj);
    startOfWeek.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);
    return tasks
      .filter((t) => t.start < endOfWeek && t.end > startOfWeek)
      .map((t) => {
        const clippedStart = t.start < startOfWeek ? startOfWeek : t.start;
        const clippedEnd = t.end > endOfWeek ? endOfWeek : t.end;
        return {
          ...t,
          start: clippedStart,
          end: clippedEnd,
          originalStart: t.start,
          originalEnd: t.end,
        };
      });
  }, [tasks, viewMode, focusDate, weekRange.startObj]);

  const showMeasurePopup = MeasurePopUp(equipments, loadData, projectId);

  const handleTaskClick = (task) => {
    showMeasurePopup(task.id);
  };

  useEffect(() => {
    const calculateWidth = () => {
      const width = calculateGanttColumnWidth(
        viewMode,
        ViewMode,
        ganttContainerRef,
        displayedTasks
      );
      setDynamicColumnWidth(width);
    };

    calculateWidth();
    window.addEventListener("resize", calculateWidth);
    return () => window.removeEventListener("resize", calculateWidth);
  }, [displayedTasks, viewMode]);

  if (loading)
    return (
      <div className="flex justify-center items-center h-full text-gray-500">
        Chargement du planning...
      </div>
    );

  return (
    <div className="w-full flex flex-col p-6 md:p-6 h-full overflow-hidden">
      {/* Top Bar */}
      <div className="w-full flex items-center justify-between gap-3 mb-4 shrink-0 border-b border-gray-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
            <History size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Chronologie : {project?.name}
            </h1>
            <p className="text-gray-500 text-sm flex items-center gap-2">
              Vue Gantt des points à sécuriser
            </p>
          </div>
        </div>
        {/* Pour les modes de vue du gantt */}
        <TimelineControls
          viewMode={viewMode}
          setViewMode={handleViewChange}
          weekRange={weekRange}
          handleWeekChange={handleWeekChange}
          setFocusDate={setFocusDate}
        />
      </div>

      {/* --- Info Panel --- */}
      <TimelineLegend tasks={tasks} viewMode={viewMode} weekRange={weekRange} />

      <div ref={ganttContainerRef} className="w-full pb-2 flex-1 min-h-0 flex flex-col [&_text]:font-normal!"> 
        {displayedTasks.length > 0 ? (
          <TimelineContext.Provider value={{ onTaskClick: handleTaskClick }}>
            <div className="rounded-xl border border-gray-200 shadow-[0_0_15px_rgba(0,0,0,0.1)] bg-white overflow-hidden h-full flex flex-col">
              <div className="flex-1 overflow-auto">
                <Gantt
                  tasks={displayedTasks}
                  viewMode={viewMode}
                  onClick={handleTaskClick}
                  locale="fr"
                  listCellWidth="400px"
                  columnWidth={dynamicColumnWidth}
                  TaskListHeader={CustomTaskListHeader}
                  TaskListTable={CustomTaskListTable}
                  TooltipContent={CustomTooltip}
                  rowHeight={55}
                  barCornerRadius={6}
                  fontFamily="Inter, system-ui, sans-serif"
                  fontSize="15px"
                />
              </div>
            </div>
          </TimelineContext.Provider>
        ) : (
          <div className="flex flex-col justify-center items-center h-full text-gray-400 italic gap-3">
            <p>Aucun point à sécuriser sur cette période.</p>
            {viewMode === ViewMode.Hour && tasks.length > 0 && (
              <button
                onClick={() => {
                  const earliestStart = tasks.reduce(
                    (min, t) => (t.start < min ? t.start : min),
                    tasks[0].start
                  );
                  setFocusDate(earliestStart);
                }}
                className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium cursor-pointer"
              >
                Aller au premier point
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

