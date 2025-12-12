import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router";
import { History, ArrowUpFromLine, ArrowDownToLine } from "lucide-react";

import { get_projects_by_id } from "../../api/projectsApi.js";
import { get_measures } from "../../api/measuresApi.js";
import { get_equipements } from "../../api/projectsApi.js";
import TimelineColumn from "../../components/timeline/TimelineColumn.jsx";

import MeasurePopUp from "../../components/measures/MeasurePopUp.jsx";
import { errorPopUp } from "../../utils/notify.js";

export default function ProjectTimeline() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [poseList, setPoseList] = useState([]);
  const [deposeList, setDeposeList] = useState([]);
  const [equipments, setEquipments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await get_projects_by_id(projectId);
        setProject(res);
      } catch (error) {
        console.error("Erreur lors du chargement de l'événement :", error);
      }
    };

    loadData();
  }, [projectId]);

  const loadData = useCallback(async () => {
    try {
      const [allMeasures, equipmentsList] = await Promise.all([
        get_measures(),
        get_equipements(),
      ]);

      setEquipments(equipmentsList);

      const projectMeasures = allMeasures
        .filter((m) => m.projectId === projectId)
        .map((m) => ({
          ...m,
          equipmentName: m.equipment ? m.equipment.name : "Aucun équipement",
          installTeamName: m.installTeam ? m.installTeam.name : "Aucune équipe",
          uninstallTeamName: m.uninstallTeam
            ? m.uninstallTeam.name
            : "Aucune équipe",
        }));

      const sortedPose = [...projectMeasures]
        .filter((m) => m.installDate)
        .sort((a, b) => new Date(a.installDate) - new Date(b.installDate));

      const sortedDepose = [...projectMeasures]
        .filter((m) => m.uninstallDate)
        .sort((a, b) => new Date(a.uninstallDate) - new Date(b.uninstallDate));

      setPoseList(sortedPose);
      setDeposeList(sortedDepose);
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

  const showMeasurePopup = MeasurePopUp(equipments, loadData, projectId);

  if (loading)
    return (
      <div className="flex justify-center items-center h-full text-gray-500">
        Chargement du planning...
      </div>
    );

  return (
    <div className="w-full h-full flex flex-col p-6 md:p-6  ">
      <div className="w-full flex items-center gap-3 mb-4 shrink-0 border-b border-gray-200 pb-4">
        <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
          <History size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Chronologie des Interventions : {project?.name}
          </h1>
          <p className="text-gray-500 text-sm">Suivi des poses et déposes</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 flex-1 min-h-0 mx-30 ">
        <div className="flex-1 h-full min-h-0">
          <TimelineColumn
            title="À Poser"
            list={poseList}
            icon={ArrowUpFromLine}
            type="pose"
            onEdit={showMeasurePopup}
          />
        </div>

        <div className="flex-1 h-full min-h-0">
          <TimelineColumn
            title="À Retirer"
            list={deposeList}
            icon={ArrowDownToLine}
            type="depose"
            onEdit={showMeasurePopup}
          />
        </div>
      </div>
    </div>
  );
}
