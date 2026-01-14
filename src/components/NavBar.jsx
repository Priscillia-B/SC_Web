import { NavLink, useNavigate } from "react-router";
import { useState, useContext } from "react";
import { AuthContext } from "../utils/auth/authContext";
import { OnlineContext } from "../utils/onlineContext";
import {
  Home,
  Briefcase,
  Wrench,
  Users,
  LogOut,
  User,
  KeyRound,
  Menu,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useRef, useEffect } from "react";

function NavBar() {
  const { user, logOut, setNeedPasswordChange } = useContext(AuthContext);
  const { isOnline, setIsOnline } = useContext(OnlineContext);
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getHomeLinkClass = ({ isActive }) => {
    const baseClass =
      "flex items-center gap-2 px-4 py-2 rounded-full font-semibold transition-all duration-200 ease-in-out";
    return isActive
      ? `${baseClass} bg-white text-[#95c11f] shadow-md transform scale-105`
      : `${baseClass} text-white hover:bg-[#8ab51a] hover:shadow-sm hover:text-white/90`;
  };

  const getProtectedLinkClass = ({ isActive }) => {
    const baseClass =
      "flex items-center gap-2 px-4 py-2 rounded-full font-semibold transition-all duration-200 ease-in-out";

    if (!user) {
      return `${baseClass} text-white/40 cursor-not-allowed`;
    }

    return isActive
      ? `${baseClass} bg-white text-[#95c11f] shadow-md transform scale-105`
      : `${baseClass} text-white hover:bg-[#8ab51a] hover:shadow-sm hover:text-white/90`;
  };

  const handleProtectedClick = (e) => {
    if (!user) {
      e.preventDefault();
    }
  };

  const handleLogout = async () => {
    await logOut();
    setIsMenuOpen(false);
    navigate("/");
  };

  const handleChangePassword = async () => {
    setNeedPasswordChange(true);
    setIsMenuOpen(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-2000 w-full shadow-lg bg-[#95c11f]">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-4 group">
            <div className="relative">
              <div className="absolute inset-0 bg-white rounded-2xl blur-md opacity-50 "></div>
              <div className="relative bg-white p-3 rounded-2xl shadow-2xl transform ">
                <span className="text-[#95c11f] font-black text-2xl leading-none">
                  S
                </span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-white font-black text-2xl tracking-tight leading-none">
                Stras<span className="font-light">Event</span>
              </span>
              <span className="text-white/60 text-xs font-medium tracking-wider">
                GESTION D'ÉVÉNEMENTS
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-1 bg-[#86ad1b]/30 p-1 rounded-full backdrop-blur-sm">
            <NavLink to="/" end className={getHomeLinkClass}>
              <Home size={18} />
              <span>Accueil</span>
            </NavLink>
            <NavLink
              to={user ? "/projects" : "/"}
              className={getProtectedLinkClass}
              onClick={handleProtectedClick}
            >
              <Briefcase size={18} />
              <span>Événements</span>
            </NavLink>

            <NavLink
              to={user ? "/equipements" : "/"}
              className={getProtectedLinkClass}
              onClick={handleProtectedClick}
            >
              <Wrench size={18} />
              <span>Équipements</span>
            </NavLink>

            <NavLink
              to={user ? "/people" : "/"}
              className={getProtectedLinkClass}
              onClick={handleProtectedClick}
            >
              <Users size={18} />
              <span>Employés</span>
            </NavLink>
          </div>
          <div className="flex items-center gap-4 min-w-[200px] justify-end">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="flex items-center gap-3 pl-4 border-l border-white/20 cursor-pointer"
                >
                  <div className="flex flex-col items-end leading-tight">
                    <span className="text-white font-bold text-sm tracking-wide">
                      {user.firstname} {user.lastname}
                    </span>
                    <span className="text-white/80 text-xs font-medium">
                      Connecté
                    </span>
                  </div>
                  <Menu size={24} className="text-white" />
                </button>

                {isMenuOpen && (
                  <div
                    ref={menuRef}
                    className="absolute right-0 mt-2 w-72 rounded-lg shadow-lg bg-white border border-gray-200 overflow-hidden"
                  >
                    <div className="py-1">
                      {/* Toggle En ligne / Hors ligne */}
                      <div className="px-4 py-3 border-b border-gray-200 ">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            {isOnline ? (
                              <Wifi className="mr-3 h-5 w-5 text-blue-500" />
                            ) : (
                              <WifiOff className="mr-3 h-5 w-5 text-gray-400" />
                            )}
                            <div className="flex flex-col">
                              <span className="text-sm font-medium text-gray-700">
                                {isOnline ? "Haute résolution" : "Résolution standard"}
                              </span>
                              <span className="text-xs text-gray-500">
                                {isOnline ? "(en ligne)" : "(hors ligne)"}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => setIsOnline(!isOnline)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                              isOnline ? "bg-blue-500" : "bg-gray-300"
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                isOnline ? "translate-x-6" : "translate-x-1"
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      <button
                        onClick={handleChangePassword}
                        className="w-full text-left text-gray-700 flex items-center px-4 py-2 text-sm hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                      >
                        <KeyRound className="mr-3 h-5 w-5 text-gray-400" />
                        <span>Modifier le mot de passe</span>
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left text-red-600 flex items-center px-4 py-2 text-sm hover:bg-red-50 transition-colors duration-150 cursor-pointer"
                      >
                        <LogOut className="mr-3 h-5 w-5 text-red-400" />
                        <span>Se déconnecter</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 opacity-80">
                <User size={18} className="text-white" />
                <span className="text-white text-sm font-semibold">
                  Non connecté
                </span>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}

export default NavBar;
