import { NavLink } from "react-router";
import { useContext } from "react";
import { AuthContext } from "../utils/authContext.js";

function NavBar() {
  const authContext = useContext(AuthContext);
  return (
    <>
      <header className="bg-violet-500 p-4">
        <nav className="flex justify-left gap-4">
          <div className="flex items-center gap-2">
            <span className="text-white font-bold text-xl">StrasEvent</span>
          </div>

          {/* --- LIENS --- */}
          <NavLink
            to="/"
            end
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-semibold transition"
          >
            Home
          </NavLink>
          <NavLink
            to={authContext.user ? "/projets" : "/"}
            end
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-semibold transition"
          >
            Projets
          </NavLink>
          <NavLink
            to={authContext.user ? "/equipements" : "/"}
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-semibold transition"
          >
            Équipements
          </NavLink>
          <NavLink
            to={authContext.user ? "/people" : "/"}
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-semibold transition"
          >
            Personnels
          </NavLink>
        </nav>
      </header>
    </>
  );
}
export default NavBar;
