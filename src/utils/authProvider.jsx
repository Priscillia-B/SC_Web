import { useEffect, useState } from "react";
import {
  login,
  logout,
  is_logged_in,
  change_password,
} from "../api/authApi.js";

import { AuthContext } from "./authContext.js";

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [needPasswordChange, setNeedPasswordChange] = useState(false);
  const [user, setUser] = useState(null);

  const logIn = async ({ username, password }) => {
    try {
      const userLogin = await login(username, password);
      setIsLoggedIn(true);
      setNeedPasswordChange(userLogin.needPasswordChange);
      const user = await is_logged_in();
      setUser(user);
    } catch (error) {
      console.log("Error connecting user", error);
      throw error;
    }
  };

  const logOut = async () => {
    const result = await logout();

    if (!result) {
      alert("Erreur lors de la déconnexion");
      return;
    }
    setIsLoggedIn(false);
    setUser(null);
    return result;
  };

  const changePassword = async ({ newPassword }) => {
    try {
      await change_password(newPassword);
      setNeedPasswordChange(false);
    } catch (error) {
      console.log("Error changing password", error);
      throw error;
    }
  };

  useEffect(() => {
    const getAuth = async () => {
      try {
        const user = await is_logged_in();
        setUser(user);
        setIsLoggedIn(!!user);
      } catch (error) {
        console.log("Error fetching user from storage", error);
        setIsLoggedIn(false);
        setUser(null);
      }
    };
    getAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        needPasswordChange,
        user,
        logIn,
        logOut,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
