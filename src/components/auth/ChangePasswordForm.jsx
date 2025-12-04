import { useState, useContext } from "react";
import { AuthContext } from "../../utils/authContext";
import { Eye, EyeOff, Lock, KeyRound } from "lucide-react";
import { INPUT_STYLE, LABEL_STYLE, BTN_STYLE } from "../../utils/style";

export default function ChangePasswordForm() {
  const authContext = useContext(AuthContext);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const newPassword = e.target.newPassword.value.trim();
    const confirmPassword = e.target.confirmPassword.value.trim();

    // Validation basique
    if (!newPassword || !confirmPassword) {
      setError("Tous les champs sont requis");
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      setLoading(false);
      return;
    }

    try {
      await authContext.changePassword({ newPassword });
      setSuccess("Mot de passe modifié avec succès !");
      e.target.reset();
    } catch (err) {
      console.log(err);
      setError(err.error || "Erreur lors de la modification du mot de passe");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 flex flex-col w-full max-w-md mx-auto">
      <h2 className="text-xl font-bold text-gray-800 mb-5 border-b pb-2 border-gray-100">
        Changer le mot de passe
      </h2>

      <form className="space-y-6 flex-1" onSubmit={handleChangePassword}>
        <div>
          <label htmlFor="newPassword" className={LABEL_STYLE}>
            <KeyRound size={16} className="text-blue-500" />
            Nouveau mot de passe
          </label>

          <div className="relative">
            <input
              className={`${INPUT_STYLE} pr-12`}
              id="newPassword"
              name="newPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Entrez votre nouveau mot de passe"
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

        {/* Confirmation */}
        <div>
          <label htmlFor="confirmPassword" className={LABEL_STYLE}>
            <Lock size={16} className="text-blue-500" />
            Confirmer le mot de passe
          </label>

          <div className="relative">
            <input
              className={`${INPUT_STYLE} pr-12`}
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirmez votre mot de passe"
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
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm text-center font-medium animate-pulse">
            {error}
          </div>
        )}

        {success && (
          <div className="p-3 bg-green-50 border border-green-200 text-green-600 rounded-lg text-sm text-center font-medium">
            {success}
          </div>
        )}

        <button
          className={`${BTN_STYLE} ${loading ? "opacity-70 cursor-wait" : ""}`}
          type="submit"
          disabled={loading}
        >
          {loading ? "Modification..." : "Changer"}
        </button>
      </form>
    </div>
  );
}
