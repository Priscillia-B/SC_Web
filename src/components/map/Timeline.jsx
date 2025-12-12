import { Clock, AlertCircle } from "lucide-react";

export default function Timeline({
  show,
  onToggle,
  startDate,
  endDate,
  value,
  onChange,
  onRelease,
  hiddenMeasuresCount = 0,
  hasValidRange = true,
}) {
  const formatDateTime = (timestamp) => {
    if (!timestamp) return "--/--/---- --:--";
    return new Date(timestamp).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "--/--/----";
    return new Date(timestamp).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // Calcul du pourcentage pour positionner l'indicateur
  const percentage = startDate && endDate && value 
    ? ((value - startDate) / (endDate - startDate)) * 100 
    : 0;


  const generateGraduations = () => {
    if (!startDate || !endDate) return [];
    
    const graduations = [];
    const duration = endDate - startDate;
    const hourInMs = 60 * 60 * 1000;
    const durationInHours = duration / hourInMs;
    
    /* Déterminer l'intervalle optimal selon la durée
    -  Moins de 6h : toutes les heures
    -  Moins de 12h : toutes les 2h
    -  Moins de 24h : toutes les 4h
    -  Moins de 2 jours : toutes les 6h
    -  Moins de 4 jours : toutes les 12h
    -  Plus de 4 jours : tous les jours
    */
    let intervalHours;
    if (durationInHours <= 6) {
      intervalHours = 1; 
    } else if (durationInHours <= 12) {
      intervalHours = 2; 
    } else if (durationInHours <= 24) {
      intervalHours = 4; 
    } else if (durationInHours <= 48) {
      intervalHours = 6; 
    } else if (durationInHours <= 96) {
    } else {
      intervalHours = 24; 
    }
    
    // Trouver le premier point d'ancrage (heure ronde selon l'intervalle)
    const start = new Date(startDate);
    const firstAnchor = new Date(start);
    firstAnchor.setMinutes(0, 0, 0);
    
    // Aligner sur l'intervalle
    const currentHour = firstAnchor.getHours();
    const alignedHour = Math.ceil(currentHour / intervalHours) * intervalHours;
    firstAnchor.setHours(alignedHour);
    
    if (firstAnchor.getTime() < startDate) {
      firstAnchor.setTime(firstAnchor.getTime() + intervalHours * hourInMs);
    }
    
    // Générer les graduations
    for (let t = firstAnchor.getTime(); t <= endDate; t += intervalHours * hourInMs) {
      const percent = ((t - startDate) / duration) * 100;
      const date = new Date(t);
      const hour = date.getHours();
      const isDay = hour === 0; 
      
      let label;
      if (isDay) {
        label = date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
      } else {
        label = `${hour}h`;
      }
      
      graduations.push({
        position: percent,
        label,
        isDay
      });
    }
    
    return graduations.filter(g => g.position >= 0 && g.position <= 100);
  };

  const graduations = generateGraduations();

  return (
    <>
      {/* Toggle Button même style que la toolbox mais sans le fond externe */}
      <button
        onClick={onToggle}
        className={`absolute bottom-6 right-4 z-[1000] h-11 px-4 rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xl ${
          show
            ? "bg-blue-500 shadow-md text-white"
            : "bg-white hover:bg-gray-100 text-gray-700"
        }`}
        title="Afficher/Masquer la frise chronologique"
      >
        <Clock size={20} />
        <span className="text-sm font-medium">{show ? "Masquer la frise" : "Frise chronologique"}</span>
      </button>

      {/* Timeline Bar */}
      {show && hasValidRange && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[999] w-[1100px] max-w-[98vw]">
          <div className="bg-white rounded-lg shadow-lg border border-gray-100">
            {/* Header: current time centered + warning on right */}
            <div className="relative flex items-center justify-center pt-2 pb-1 px-4">
              {/* Date actuelle centrée */}
              <div className="bg-blue-600 text-white px-3 py-1 rounded-full shadow">
                <span className="font-semibold text-xs whitespace-nowrap">
                  {formatDateTime(value)}
                </span>
              </div>
              {/* Warning calé à gauche */}
              {hiddenMeasuresCount > 0 && (
                <div className="absolute left-4 flex items-center gap-1.5 text-[11px] text-orange-700 bg-orange-100 px-3 py-1 rounded-full border border-orange-200">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span><strong>{hiddenMeasuresCount}</strong> point{hiddenMeasuresCount > 1 ? 's' : ''} non affiché{hiddenMeasuresCount > 1 ? 's' : ''} (dates incomplètes)</span>
                </div>
              )}
            </div>

            <div className="px-6 pt-2 pb-3 flex items-center gap-4">
              <div className="text-[11px] text-gray-600 font-medium shrink-0 min-w-[75px]">
                {formatDate(startDate)}
              </div>

              <div className="flex-1 relative pb-5">
                <div className="relative h-2 bg-gray-100 rounded-full">
                  {graduations.map((grad, idx) => (
                    <div
                      key={`tick-${idx}`}
                      className={`absolute ${
                        grad.isDay 
                          ? 'w-0.5 h-4 bg-gray-400 -bottom-1' 
                          : 'w-px h-2 bg-gray-300 top-0'
                      }`}
                      style={{ left: `${grad.position}%`, transform: 'translateX(-50%)' }}
                    />
                  ))}
                  
                  <div 
                    className="absolute top-0 left-0 h-full bg-blue-500 rounded-full"
                    style={{ width: `${percentage}%` }}
                  />
                  
                  <div 
                    className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white border-2 border-blue-600 rounded-full shadow pointer-events-none"
                    style={{ left: `calc(${percentage}% - 7px)` }}
                  />
                </div>

                <div className="absolute top-4 left-0 right-0">
                  {graduations.map((grad, idx) => (
                    <div
                      key={idx}
                      className="absolute -translate-x-1/2"
                      style={{ left: `${grad.position}%` }}
                    >
                      <span className={`text-center whitespace-nowrap ${
                        grad.isDay 
                          ? 'text-[11px] font-bold text-gray-700' 
                          : 'text-[10px] text-gray-400'
                      }`}>
                        {grad.label}
                      </span>
                    </div>
                  ))}
                </div>
                
                <input
                  type="range"
                  min={startDate}
                  max={endDate}
                  value={value || startDate}
                  onChange={(e) => onChange(Number(e.target.value))}
                  onMouseUp={onRelease}
                  onTouchEnd={onRelease}
                  className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>

              <div className="text-[11px] text-gray-600 font-medium shrink-0 min-w-[75px] text-right">
                {formatDate(endDate)}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Message si aucune mesure valide */}
      {show && !hasValidRange && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[999] max-w-lg">
          <div className="bg-orange-50 border border-orange-200 rounded-lg px-6 py-4 shadow-lg">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-orange-800 font-medium">
                  Impossible d'afficher la frise chronologique
                </p>
                <p className="text-orange-700 text-sm mt-1">
                  Aucun point n'a de dates d'installation et de retrait complètes.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
