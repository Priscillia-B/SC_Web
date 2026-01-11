import useTimelineLogic from "../../../hooks/useTimelineLogic";
import ToggleButton from "./ToggleButton";
import HiddenDataWarning from "./HiddenDataWarning";
import Controls from "./Controls";
import StepSelector from "./StepSelector";
import Slider from "./Slider";
import InvalidWarning from "./InvalidWarning";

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
  interventionDates = [],
  showIncomplete,
  onToggleIncomplete,
}) {
  const {
    stepMode,
    setStepMode,
    inputValue,
    isPlaying,
    togglePlay,
    handleManualDateChange,
    commitDateChange,
    handleKeyDown,
    startContinuousMove,
    stopContinuousMove,
  } = useTimelineLogic({
    value,
    startDate,
    endDate,
    onChange,
    onRelease,
    interventionDates,
    show,
    hasValidRange,
  });

  return (
    <>
      <ToggleButton show={show} onToggle={onToggle} />

      {/* Timeline Bar */}
      {show && hasValidRange && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-999 w-[1100px] max-w-[98vw]">
          <div className="bg-white rounded-lg shadow-lg border border-gray-100">
            <div className="relative py-2 px-3 flex items-center gap-3">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <HiddenDataWarning
                  hiddenMeasuresCount={hiddenMeasuresCount}
                  showIncomplete={showIncomplete}
                  onToggleIncomplete={onToggleIncomplete}
                />
              </div>

              <Controls
                isPlaying={isPlaying}
                onTogglePlay={togglePlay}
                onStepBefore={{
                  start: () => startContinuousMove(-1),
                  stop: stopContinuousMove,
                }}
                onStepAfter={{
                  start: () => startContinuousMove(1),
                  stop: stopContinuousMove,
                }}
                inputValue={inputValue}
                onManualDateChange={handleManualDateChange}
                onCommitDateChange={commitDateChange}
                onKeyDown={handleKeyDown}
                value={value}
                startDate={startDate}
                endDate={endDate}
              />

              <div className="flex items-center justify-end gap-2 min-w-0 flex-1">
                <StepSelector
                  stepMode={stepMode}
                  setStepMode={setStepMode}
                  hasInterventions={
                    interventionDates.filter(
                      (d) => d !== startDate && d !== endDate
                    ).length > 0
                  }
                />
              </div>
            </div>

            <Slider
              startDate={startDate}
              endDate={endDate}
              value={value}
              onChange={onChange}
              onRelease={onRelease}
            />
          </div>
        </div>
      )}

      {/* Message si aucune mesure/point valide */}
      {show && !hasValidRange && <InvalidWarning />}
    </>
  );
}
