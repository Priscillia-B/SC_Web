import { useEffect, useState } from "react";
import {
  login,
  logout,
  is_logged_in,
  change_password,
  init_user,
  init_user_test,
} from "../../api/authApi.js";
import { keep_alive } from "../../api/keepAlive.js";

import { AuthContext } from "./authContext.js";

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [needPasswordChange, setNeedPasswordChange] = useState(false);
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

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

  const initUser = async ({
    username,
    firstname,
    lastname,
    password,
    autoLogin = false,
  }) => {
    const data = await init_user({
      username,
      firstname,
      lastname,
      password,
      autoLogin,
    });
    if (autoLogin) {
      const currentUser = await is_logged_in();
      setUser(currentUser);
      setIsLoggedIn(true);
    }
    return data;
  };

  const isInitializationRequired = async () => {
    try {
      await init_user_test();
    } catch (err) {
      if (err.message === "Initialization has already been completed") {
        return false;
      }
      console.log("Initialization can proceed");
      return true;
    }
    return true;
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
      } finally {
        setLoading(false);
      }
    };
    getAuth();
  }, []);

  useEffect(() => {
    let intervalId;

    intervalId = setInterval(() => {
      keep_alive().catch((err) => console.error("KeepAlive fail", err));
    }, 25000);

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        needPasswordChange,
        user,
        loading,
        logIn,
        logOut,
        changePassword,
        initUser,
        isInitializationRequired,
        setNeedPasswordChange,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
