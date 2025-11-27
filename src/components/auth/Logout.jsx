import { useContext } from "react";
import { AuthContext } from "../../utils/authContext.js";

export default function Logout() {
  const authContext = useContext(AuthContext);
  console.log("User to logout:", authContext.user);
  return (
    <div className="mt-6 w-full max-w-md bg-white p-8 rounded shadow text-center">
      <h2 className="text-2xl mb-4">Vous êtes connecté en tant que :</h2>
      <p className="text-lg font-semibold">{authContext.user.username}</p>
      <button
        className="mt-6 bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline cursor-pointer"
        onClick={authContext.logOut}
      >
        Se déconnecter
      </button>
    </div>
  );
}
