import { NavLink } from "react-router";

function NavBar(){
    return(
        <>
            <header className="bg-violet-500 p-4">
                <nav className="flex justify-left gap-4">
                    {/* --- LOGO --- */}
                    <div className="flex items-center gap-2">
                        <img 
                            src="src/assets/yellow-happy-smile-face-emoticon-png.png"
                            alt="Logo"
                            className="h-10 w-10 object-contain" // Ajuste la taille si besoin
                        />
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
                        to="/projets"
                        end
                        className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-semibold transition"
                    >
                        Projets
                    </NavLink>
                    <NavLink
                        to="/equipements"
                        className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-semibold transition"
                    >
                        Équipements
                    </NavLink>
                </nav>
            </header>
        </>
    )
} export default  NavBar;