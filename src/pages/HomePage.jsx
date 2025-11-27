import { useContext } from "react";
import { AuthContext } from "../utils/authContext.js";
import LoginForm from "../components/auth/LoginForm.jsx";
import ChangePasswordForm from "../components/auth/ChangePasswordForm.jsx";
import Logout from "../components/auth/Logout.jsx";

export default function HomePage() {
  const authContext = useContext(AuthContext);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
      <h1 className="text-4xl text-center mt-8">Bienvenue sur StrasEvent</h1>
      {authContext.user && authContext.needPasswordChange && (
        <>
          <p className="mt-6 text-lg">
            Vous avez utilisé un mot de passe temporaire, veuillez le changer
          </p>
          <ChangePasswordForm />
        </>
      )}
      {!authContext.user && <LoginForm />}
      {authContext.user && !authContext.needPasswordChange && <Logout />}
    </div>
  );
}
