import { Outlet, Link, useLocation } from "react-router";
import { Settings, MapPinned, Users, FileUp } from "lucide-react";

export default function ProjectDetails() {
  const location = useLocation();
  const pathname = location.pathname;

  const isActive = (path) => {
    if (path === "") {
      return (
        pathname.endsWith("/") ||
        (!pathname.includes("/settings") &&
          !pathname.includes("/teams") &&
          !pathname.includes("/export"))
      );
    }
    return pathname.includes(path);
  };
  return (
    <div className="h-full flex bg-gray-100">
      <aside className="bg-white shadow-lg">
        <div className="p-4">
          <nav className="flex flex-col gap-2">
            <Link
              to="settings"
              className={`p-2 rounded transition ${
                isActive("settings")
                  ? "bg-blue-100 text-blue-600"
                  : "hover:bg-gray-100"
              }`}
            >
              <Settings />
            </Link>
            <Link
              to=""
              className={`p-2 rounded transition ${
                isActive("") ? "bg-blue-100 text-blue-600" : "hover:bg-gray-100"
              }`}
            >
              <MapPinned />
            </Link>
            <Link
              to="teams"
              className={`p-2 rounded transition ${
                isActive("teams")
                  ? "bg-blue-100 text-blue-600"
                  : "hover:bg-gray-100"
              }`}
            >
              <Users />
            </Link>
            <Link
              to="export"
              className={`p-2 rounded transition ${
                isActive("export")
                  ? "bg-blue-100 text-blue-600"
                  : "hover:bg-gray-100"
              }`}
            >
              <FileUp />
            </Link>
          </nav>
        </div>
      </aside>

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
