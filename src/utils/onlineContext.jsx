import { createContext, useState, useEffect } from "react";

export const OnlineContext = createContext();

export const OnlineProvider = ({ children }) => {
  const [isOnline, setIsOnlineState] = useState(() => {
    // Récupérer l'état initial depuis localStorage
    const savedOnlineState = localStorage.getItem("isOnline");
    return savedOnlineState ? JSON.parse(savedOnlineState) : false;
  });

  const setIsOnline = (value) => {
    setIsOnlineState(value);
    localStorage.setItem("isOnline", JSON.stringify(value));
  };

  useEffect(() => {
    // Synchroniser avec localStorage si modifié dans un autre onglet
    const handleStorageChange = (e) => {
      if (e.key === "isOnline" && e.newValue !== null) {
        setIsOnlineState(JSON.parse(e.newValue));
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return (
    <OnlineContext.Provider value={{ isOnline, setIsOnline }}>
      {children}
    </OnlineContext.Provider>
  );
};
