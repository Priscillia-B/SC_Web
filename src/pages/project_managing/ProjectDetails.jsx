import { Outlet, Link } from "react-router";
import { Settings, MapPinned, Users, FileUp } from "lucide-react";

export default function ProjectDetails() {
  return (
    <div className="h-full flex bg-gray-100">
      <aside className="bg-white shadow-lg">
        <div className="p-4">
          <nav className="flex flex-col gap-2">
            <Link
              to="settings"
              className="p-2 rounded hover:bg-gray-100 transition"
            >
              <Settings />
            </Link>
            <Link to="" className="p-2 rounded hover:bg-gray-100 transition">
              <MapPinned />
            </Link>
            <Link
              to="teams"
              className="p-2 rounded hover:bg-gray-100 transition"
            >
              <Users />
            </Link>
            <Link
              to="export"
              className="p-2 rounded hover:bg-gray-100 transition"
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
