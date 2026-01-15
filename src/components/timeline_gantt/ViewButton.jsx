export default function ViewButton({
  mode,
  label,
  // eslint-disable-next-line no-unused-vars
  icon: Icon,
  currentMode,
  setViewMode,
}) {
  const isActive = currentMode === mode;

  return (
    <button
      onClick={() => setViewMode(mode)}
      className={`
        relative flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-200 outline-none cursor-pointer
        ${
          isActive
            ? "bg-blue-600 text-white shadow-md ring-2 ring-blue-100 scale-105 z-10"
            : "text-slate-500 hover:text-blue-600 hover:bg-blue-50"
        }
      `}
    >
      <Icon size={16} strokeWidth={isActive ? 2.5 : 2} />
      <span className={`${isActive ? "block" : "hidden md:block"}`}>
        {label}
      </span>
    </button>
  );
}