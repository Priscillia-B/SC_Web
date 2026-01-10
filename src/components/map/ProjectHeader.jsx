import { formatDateToDisplay } from "../../utils/conversion.js";

export default function ProjectHeader({ project }) {
  return (
    <div className="absolute top-4 left-20 z-1000 bg-white px-6 py-3.5 rounded-3xl shadow-md border border-gray-200">
      <h1 className="font-bold text-gray-900 text-base leading-tight mb-1">
        {project?.name}
      </h1>
      <p className="text-xs text-gray-600 leading-relaxed">
        Du {formatDateToDisplay(project?.beginsAt)} au{" "}
        {formatDateToDisplay(project?.endsAt)}
      </p>
    </div>
  );
}
