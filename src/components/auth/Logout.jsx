import { useContext } from "react";
import { AuthContext } from "../../utils/auth/authContext.js";

export default function Logout() {
  const authContext = useContext(AuthContext);

  const handlePasswordChange = () => {
    alert("Redirection vers la page de changement de mot de passe");
  };

  return (
    <>
      <div
        className="
            w-full 
            bg-white 
            p-8 
            border-4
            rounded-lg 
            shadow 
            lg:fixed 
            right-6 
            top-24 
            lg:h-[85vh] 
            flex 
            flex-col 
            justify-center
            items-center
            text-center
          "
        style={{ borderColor: "#95C11F" }}
      >
        <h2 className="text-3xl font-semibold text-gray-800 mb-3">
          Vous êtes connecté
        </h2>

        <p className="text-xl text-gray-700 font-medium mb-8">
          {authContext.user.username}
        </p>

        <button
          className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition cursor-pointer mb-4"
          onClick={authContext.logOut}
        >
          Se déconnecter
        </button>

        <button
          className="w-full bg-white border-2 hover:bg-blue-300 text-blue-800 font-semibold py-2 px-4 rounded transition cursor-pointer"
          style={{ borderColor: "blue" }}
          onClick={handlePasswordChange}
        >
          Modifier mon mot de passe
        </button>
      </div>
    </>
  );
}
