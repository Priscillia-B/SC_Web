import { useState, useContext } from "react";
import { AuthContext } from "../../utils/authContext.js";

export default function ChangePasswordForm() {
  const authContext = useContext(AuthContext);
  const [error, setError] = useState("");

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      const newPassword = e.target.newPassword.value;
      const confirmPassword = e.target.confirmPassword.value;

      if (newPassword !== confirmPassword) {
        setError("Les mots de passe ne correspondent pas");
        return;
      }

      await authContext.changePassword({ newPassword });
    } catch (error) {
      console.log(error);
      setError(error.error || "Erreur lors de la modification du mot de passe");
    }
  };

  return (
    <form
      className="mt-6 w-full max-w-md bg-white p-8 rounded shadow"
      onSubmit={handleChangePassword}
    >
      <div className="mb-4">
        <label
          className="block text-gray-700 text-sm font-bold mb-2"
          htmlFor="newPassword"
        >
          Nouveau mot de passe
        </label>
        <input
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          id="newPassword"
          type="password"
          placeholder="Entrez votre nouveau mot de passe"
        />
      </div>
      <div className="mb-6">
        <label
          className="block text-gray-700 text-sm font-bold mb-2"
          htmlFor="confirmPassword"
        >
          Confirmer le mot de passe
        </label>
        <input
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
          id="confirmPassword"
          type="password"
          placeholder="Confirmez votre nouveau mot de passe"
        />
      </div>
      <button
        className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline cursor-pointer w-full"
        type="submit"
      >
        Changer le mot de passe
      </button>
      {error && <p className="text-red-500 text-center mt-4">{error}</p>}
    </form>
  );
}
