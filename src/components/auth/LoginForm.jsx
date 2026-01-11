import { useState, useContext } from "react";
import { AuthContext } from "../../utils/auth/authContext";
import { Eye, EyeOff, User, Lock } from "lucide-react";
import { INPUT_STYLE, LABEL_STYLE, BTN_STYLE } from "../../utils/style";

export default function LoginForm() {
  const authContext = useContext(AuthContext);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleConnect = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const username = e.target.username.value;
    const password = e.target.password.value;

    if (!username || !password) {
      setError("Tous les champs sont requis");
      setLoading(false);
      return;
    }

    try {
      await authContext.logIn({ username, password });
    } catch (error) {
      console.log(error.message);
      setError("Nom d'utilisateur ou mot de passe invalide");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 flex flex-col w-full max-w-md mx-auto">
      <h2 className="text-xl font-bold text-gray-800 mb-5 border-b pb-2 border-gray-100">
        Connexion
      </h2>

      <form className="space-y-6 flex-1" onSubmit={handleConnect}>
        <div>
          <label className={LABEL_STYLE}>
            <User size={16} className="text-blue-500" />
            Nom d'utilisateur
          </label>
          <input
            className={INPUT_STYLE}
            id="username"
            name="username"
            type="text"
            placeholder="Entrez votre nom d'utilisateur"
            required
          />
        </div>

        <div>
          <label className={LABEL_STYLE}>
            <Lock size={16} className="text-blue-500" />
            Mot de passe
          </label>

          <div className="relative">
            <input
              className={`${INPUT_STYLE} pr-12`}
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Entrez votre mot de passe"
              required
            />

            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-blue-600 transition-colors focus:outline-none"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm text-center font-medium animate-pulse">
            {error}
          </div>
        )}

        <button
          className={`${BTN_STYLE} ${loading ? "opacity-70 cursor-wait" : ""}`}
          type="submit"
          disabled={loading}
        >
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </form>
    </div>
  );
}
