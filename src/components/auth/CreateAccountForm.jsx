import { useState, useContext } from "react";
import { AuthContext } from "../../utils/auth/authContext.js";
import {
  Eye,
  EyeOff,
  User,
  Lock,
  CheckCircle,
  UserPlus,
  Type,
} from "lucide-react";
import { INPUT_STYLE, LABEL_STYLE, BTN_STYLE } from "../../utils/style";

export default function CreateAccountForm() {
  const authContext = useContext(AuthContext);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const username = e.target.username.value.trim();
    const firstname = e.target.firstname.value.trim();
    const lastname = e.target.lastname.value.trim();
    const password = e.target.password.value.trim();
    const confirmPassword = e.target.confirmPassword.value.trim();

    if (!username || !password || !firstname || !lastname || !confirmPassword) {
      setError("Tous les champs sont requis");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      setLoading(false);
      return;
    }

    try {
      await authContext.initUser({
        username,
        password,
        firstname,
        lastname,
        autoLogin: true,
      });
    } catch (err) {
      console.error(err);
      let message = "Une erreur est survenue";
      try {
        message = JSON.parse(err.message).error || err.message;
      } catch {
        message = err.message;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 flex flex-col w-full max-w-md mx-auto">
      <h2 className="text-xl font-bold text-gray-800 mb-5 border-b pb-2 border-gray-100">
        Créer un compte
      </h2>

      <form className="space-y-4 flex-1" onSubmit={handleCreate}>
        <div>
          <label htmlFor="username" className={LABEL_STYLE}>
            <User size={16} className="text-blue-500" />
            Nom d'utilisateur
          </label>
          <input
            className={INPUT_STYLE}
            id="username"
            name="username"
            type="text"
            placeholder="Choisissez un pseudo"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="firstname" className={LABEL_STYLE}>
              <Type size={16} className="text-blue-500" />
              Prénom
            </label>
            <input
              className={INPUT_STYLE}
              id="firstname"
              name="firstname"
              type="text"
              placeholder="Votre prénom"
              required
            />
          </div>
          <div>
            <label htmlFor="lastname" className={LABEL_STYLE}>
              <Type size={16} className="text-blue-500" />
              Nom
            </label>
            <input
              className={INPUT_STYLE}
              id="lastname"
              name="lastname"
              type="text"
              placeholder="Votre nom"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className={LABEL_STYLE}>
            <Lock size={16} className="text-blue-500" />
            Mot de passe
          </label>
          <div className="relative">
            <input
              className={`${INPUT_STYLE} pr-12`}
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Votre mot de passe"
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

        <div>
          <label htmlFor="confirmPassword" className={LABEL_STYLE}>
            <CheckCircle size={16} className="text-blue-500" />
            Confirmer le mot de passe
          </label>
          <div className="relative">
            <input
              className={`${INPUT_STYLE} pr-12`}
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Répétez le mot de passe"
              required
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-blue-600 transition-colors focus:outline-none"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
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
          <UserPlus size={20} />
          {loading ? "Création..." : "S'inscrire"}
        </button>
      </form>
    </div>
  );
}
