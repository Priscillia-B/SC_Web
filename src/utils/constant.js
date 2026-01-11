import blocs_icon from "../assets/cubes-solid-full.svg";
import heras_barrier_icon from "../assets/road-barrier-solid-full.svg";
import obstacles_icon from "../assets/road-spikes-solid-full.svg";
import machine_icon from "../assets/snowplow-solid-full.svg";
import slide from "../assets/ticket-simple-solid-full.svg";
import vauban_barrier_icon from "../assets/xmarks-lines-solid-full.svg";
import plot_image from "../assets/plot.svg";
import question_icon from "../assets/circle-question-regular-full.svg";

export const COLORS = [
  { name: "Bleu", value: "blue" },
  { name: "Rouge", value: "red" },
  { name: "Vert", value: "green" },
  { name: "Violet", value: "purple" },
  { name: "Orange", value: "orange" },
  { name: "Jaune", value: "yellow" },
  { name: "Brun", value: "brown" },
  { name: "Cyan", value: "aqua" },
  { name: "Rose", value: "fuchsia" },
];

export const ICONS = Object.freeze({
  "Glissières béton armé (GBA)": slide,
  "Barrières Vauban": vauban_barrier_icon,
  "Barrières Héras": heras_barrier_icon,
  "Engins de blocage": machine_icon,
  "Blocs de béton": blocs_icon,
  Obstacles: obstacles_icon,
  "Custom": plot_image,
  "Default": question_icon,
});

export const PRESET_COLORS = [
  "#3388ff", // Bleu
  "#ef4444", // Rouge
  "#22c55e", // Vert
  "#eab308", // Jaune
  "#a855f7", // Violet
  "#f97316", // Orange
  "#000000", // Noir
];

export const MODES = {
  MOUSE: "mouse",
  MEASURE: "measure",
  TRASH: "trash",
  POLYGON: "polygon",
  LINE: "line",
  POINT: "point",
  EDIT: "edit",
  PATH: "path",
};