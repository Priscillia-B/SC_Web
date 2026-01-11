import { useState, useEffect, useRef, useCallback } from "react";

export const formatDateTime = (timestamp) => {
    if (!timestamp) return "--/--/---- --:--";
    return new Date(timestamp).toLocaleString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

export const formatDate = (timestamp) => {
    if (!timestamp) return "--/--/----";
    return new Date(timestamp).toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
};

export const generateGraduations = (startDate, endDate) => {
    if (!startDate || !endDate) return [];

    const graduations = [];
    const duration = endDate - startDate;
    const hourInMs = 60 * 60 * 1000;
    const dayInMs = 24 * hourInMs;
    const durationInHours = duration / hourInMs;
    const durationInDays = duration / dayInMs;

    // Cible : 8-10 graduations
    const targetTicks = 9;

    let intervalMs, formatType;

    // Choisir l'unité et l'intervalle en fonction de la durée totale
    if (durationInHours < 12) {
        // Très court intervalles en heures (1h ou 2h)
        const intervalHours = durationInHours / targetTicks < 1 ? 1 : 2;
        intervalMs = intervalHours * hourInMs;
        formatType = "hour";
    } else if (durationInHours < 48) {
        // Court intervalles de 3h, 6h ou 12h
        const rawHours = durationInHours / targetTicks;
        const intervalHours = rawHours <= 3 ? 3 : rawHours <= 6 ? 6 : 12;
        intervalMs = intervalHours * hourInMs;
        formatType = "hour";
    } else if (durationInDays < 14) {
        // Moyen intervalles d'1 ou 2 jours
        const intervalDays = durationInDays / targetTicks < 1.5 ? 1 : 2;
        intervalMs = intervalDays * dayInMs;
        formatType = "day";
    } else if (durationInDays < 60) {
        // Long intervalles de 3, 5 ou 7 jours
        const rawDays = durationInDays / targetTicks;
        const intervalDays = rawDays <= 4 ? 3 : rawDays <= 6 ? 5 : 7;
        intervalMs = intervalDays * dayInMs;
        formatType = "day";
    } else {
        // Très long intervalles de 10, 15 ou 30 jours
        const rawDays = durationInDays / targetTicks;
        const intervalDays = rawDays <= 12 ? 10 : rawDays <= 20 ? 15 : 30;
        intervalMs = intervalDays * dayInMs;
        formatType = "day";
    }

    // Trouver le premier point d'ancrage aligné
    const firstAnchor = new Date(startDate);
    firstAnchor.setMinutes(0, 0, 0);

    if (formatType === "hour") {
        const intervalHours = intervalMs / hourInMs;
        const currentHour = firstAnchor.getHours();
        const alignedHour =
            Math.ceil(currentHour / intervalHours) * intervalHours;
        firstAnchor.setHours(alignedHour);
    } else {
        // Pour les jours, aligner à minuit
        firstAnchor.setHours(0);
        const intervalDays = intervalMs / dayInMs;
        const daysSinceEpoch = Math.floor(firstAnchor.getTime() / dayInMs);
        const alignedDays =
            Math.ceil(daysSinceEpoch / intervalDays) * intervalDays;
        firstAnchor.setTime(alignedDays * dayInMs);
    }

    if (firstAnchor.getTime() < startDate) {
        firstAnchor.setTime(firstAnchor.getTime() + intervalMs);
    }

    // Générer les graduations
    for (let t = firstAnchor.getTime(); t <= endDate; t += intervalMs) {
        const percent = ((t - startDate) / duration) * 100;

        const date = new Date(t);

        let label;
        if (formatType === "hour") {
            label = `${date.getHours()}h`;
        } else {
            label = date.toLocaleDateString("fr-FR", {
                day: "2-digit",
                month: "2-digit",
            });
        }

        graduations.push({
            position: percent,
            label,
            isDay: formatType === "day",
        });
    }

    return graduations.filter((g) => g.position >= 0 && g.position <= 100);
};

export default function useTimelineLogic({
    value,
    startDate,
    endDate,
    onChange,
    onRelease,
    interventionDates = [],
    show,
    hasValidRange,
}) {
    const [stepMode, setStepMode] = useState("10min");
    const [inputValue, setInputValue] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);

    // Synchroniser l'inputValue avec la valeur reçue
    useEffect(() => {
        if (!isEditing) {
            setInputValue(formatDateTime(value));
        }
    }, [value, isEditing]);

    const handleStep = useCallback(
        (direction) => {
            let newValue = value;
            if (stepMode === "1min") {
                newValue += direction * 60 * 1000;
            } else if (stepMode === "10min") {
                newValue += direction * 10 * 60 * 1000;
            } else if (stepMode === "1hour") {
                newValue += direction * 60 * 60 * 1000;
            } else if (stepMode === "intervention") {
                if (direction > 0) {
                    const next = interventionDates.find((d) => d > value + 1000);
                    if (next) newValue = next;
                } else {
                    const prev = [...interventionDates]
                        .reverse()
                        .find((d) => d < value - 1000);
                    if (prev) newValue = prev;
                }
            }

            if (newValue < startDate) newValue = startDate;
            if (newValue > endDate) newValue = endDate;

            onChange(newValue);
            onRelease(newValue);
        },
        [
            value,
            stepMode,
            interventionDates,
            startDate,
            endDate,
            onChange,
            onRelease,
        ]
    );

    const togglePlay = () => {
        if (!isPlaying && value >= endDate) {
            // Revenir au début si on relance la lecture à la fin
            onChange(startDate);
            onRelease(startDate);
        }
        setIsPlaying(!isPlaying);
    };

    // Auto-play
    useEffect(() => {
        let interval;
        if (isPlaying) {
            // Stopper si on atteint la fin
            if (value >= endDate) {
                setIsPlaying(false);
                return;
            }

            // Stopper si on atteint la dernière intervention
            if (stepMode === "intervention" && interventionDates.length > 0) {
                const lastIntervention =
                    interventionDates[interventionDates.length - 1];
                if (value >= lastIntervention - 1000) {
                    setIsPlaying(false);
                    return;
                }
            }

            interval = setInterval(() => {
                handleStep(1);
            }, 200);
        }
        return () => clearInterval(interval);
    }, [isPlaying, value, endDate, stepMode, interventionDates, handleStep]);

    // Déplacement continu (maintien de la souris sur les flèches)
    const handleStepRef = useRef(handleStep);
    useEffect(() => {
        handleStepRef.current = handleStep;
    });

    const intervalRef = useRef(null);

    const startContinuousMove = (direction) => {
        handleStepRef.current(direction);
        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = setInterval(() => {
            handleStepRef.current(direction);
        }, 100);
    };

    const stopContinuousMove = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    };

    const handleManualDateChange = (e) => {
        setInputValue(e.target.value);
    };

    const commitDateChange = () => {
        // Parser le format "DD/MM/YYYY HH:mm"
        const regex = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/;
        const match = inputValue.match(regex);

        if (match) {
            const [_, day, month, year, hour, minute] = match;
            const newDate = new Date(
                Number(year),
                Number(month) - 1,
                Number(day),
                Number(hour),
                Number(minute)
            );
            const newTimestamp = newDate.getTime();

            if (!isNaN(newTimestamp)) {
                let finalValue = newTimestamp;
                if (finalValue < startDate) finalValue = startDate;
                if (finalValue > endDate) finalValue = endDate;

                onChange(finalValue);
                onRelease(finalValue);
            } else {
                setInputValue(formatDateTime(value));
            }
        } else {
            setInputValue(formatDateTime(value));
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            commitDateChange();
            e.target.blur();
        }
    };

    // Raccourcis clavier pour naviguer dans la timeline
    useEffect(() => {
        if (!show || !hasValidRange) return;

        const onKeyDown = (e) => {
            if (
                document.activeElement.tagName === "INPUT" ||
                document.activeElement.tagName === "SELECT" ||
                document.activeElement.tagName === "TEXTAREA"
            ) {
                return;
            }

            if (e.key === "ArrowLeft") {
                handleStep(-1);
            } else if (e.key === "ArrowRight") {
                handleStep(1);
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [show, hasValidRange, handleStep]);

    return {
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
    };
}
