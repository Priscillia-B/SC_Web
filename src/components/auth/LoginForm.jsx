import { useState, useContext } from "react";
import { AuthContext } from "../../utils/authContext.js";
import { Eye, EyeOff } from "lucide-react";

export default function LoginForm() {
  const authContext = useContext(AuthContext);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleConnect = async (e) => {
    e.preventDefault();
    try {
      const username = e.target.username.value;
      const password = e.target.password.value;

      await authContext.logIn({ username, password });
    } catch (error) {
      console.log(error.message);
      setError(
        JSON.parse(error.message).error || "Erreur lors de la connexion"
      );
    }
  };

  return (
    <form
      className="mt-6 w-full max-w-md bg-white p-8 rounded shadow"
      onSubmit={handleConnect}
    >
      <div className="mb-4">
        <label
          className="block text-gray-700 text-sm font-bold mb-2"
          htmlFor="username"
        >
          Nom d'utilisateur
        </label>
        <input
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          id="username"
          type="text"
          placeholder="Entrez votre nom d'utilisateur"
        />
      </div>
      <div className="mb-6">
        <label
          className="block text-gray-700 text-sm font-bold mb-2"
          htmlFor="password"
        >
          Mot de passe
        </label>
        <div className="relative">
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 pr-10 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="Entrez votre mot de passe"
          />
          <button
            type="button"
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-600 hover:text-gray-800 focus:outline-none"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
      </div>
      <button
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline cursor-pointer w-full"
        type="submit"
      >
        Se connecter
      </button>
      {error && <p className="text-red-500 text-center mt-4">{error}</p>}
    </form>
  );
}
