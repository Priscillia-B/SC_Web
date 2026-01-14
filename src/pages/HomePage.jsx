import { useContext, useState, useEffect } from "react";
import { AuthContext } from "../utils/auth/authContext.js";
import LoginForm from "../components/auth/LoginForm.jsx";
import ChangePasswordForm from "../components/auth/ChangePasswordForm.jsx";
import CreateAccountForm from "../components/auth/CreateAccountForm.jsx";
import { useNavigate } from "react-router";

export default function HomePage() {
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const [initializationRequired, setInitializationRequired] = useState(false);

  const handleGoToProject = () => {
    navigate("/projects");
  };

  useEffect(() => {
    const checkInit = async () => {
      const required = await authContext.isInitializationRequired();
      setInitializationRequired(required);
    };
    checkInit();
  }, [authContext]);

  useEffect(() => {
    return () => {
      if (authContext.setNeedPasswordChange) {
        authContext.setNeedPasswordChange(false);
      }
    };
  }, []);

  return (
    <div className="h-full flex flex-col items-center justify-center bg-gray-100">
      {authContext.user &&
        !authContext.needPasswordChange &&
        !initializationRequired && (
          <>
            <h1 className="text-4xl font-extrabold text-center text-gray-900 mt-10 mb-8 tracking-tight">
              Bienvenue sur <span className="text-[#95c11f]">StrasEvent</span>
            </h1>

            <div className="lg:w-11/16 w-full flex flex-col justify-center space-y-10">
              <h2 className="text-4xl font-bold text-gray-800 mb-10">
                Planifiez vos événements urbains en toute simplicité
              </h2>
              <div className="text-xl text-gray-600 mb-4 text-justify flex flex-col gap-4">
                <p>
                  Coordonnez les opérations logistiques nécessaires aux
                  manifestations organisées sur Strasbourg et l’Eurométropole.
                </p>
                <p>
                  Visualisez la carte du territoire, positionnez les équipements
                  et structurez vos besoins pour garantir la sécurité et
                  l’efficacité de chaque événement.
                </p>
                <p>
                  Centralisez vos mesures de sécurité et exportez toutes les
                  informations nécessaires pour vos équipes de terrain.
                </p>
              </div>

              <div
                className="flex justify-center mt-5"
                onClick={handleGoToProject}
              >
                <button
                  className={`bg-[#95c11f] hover:bg-[#8ab51a] text-white font-bold py-3 px-4 rounded-lg shadow-md transition duration-150 ease-in-out flex items-center justify-center gap-2 cursor-pointer`}
                  onClick={handleGoToProject}
                >
                  Commencer la planification
                </button>
              </div>
            </div>
          </>
        )}

      {authContext.user && authContext.needPasswordChange && (
        <ChangePasswordForm />
      )}

      {!authContext.user && initializationRequired && <CreateAccountForm />}

      {!authContext.user && !initializationRequired && <LoginForm />}
    </div>
  );
}
