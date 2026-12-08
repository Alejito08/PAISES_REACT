import React, {  createContext,  useContext,  useEffect,  useState } from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

// Crear el contexto
const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  // Estado de la sesión
  const [isSession, setIsSession] = useState(null);

  // Token del usuario
  const [token, setToken] = useState(null);

  // Estado de carga
  const [isLoading, setIsLoading] = useState(true);

  // Obtener la sesión guardada
  const isSessionData = async () => {
    try {
      const tokenUser = await AsyncStorage.getItem('@tokenUser');

      if (tokenUser) {
        setToken(tokenUser);
        setIsSession(true);
      } else {
        setToken(null);
        setIsSession(false);
      }
    } catch (error) {
      console.error('Error al obtener la sesión:', error);
      setToken(null);
      setIsSession(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Guardar el token cuando el usuario inicia sesión
  const login = async (tokenUser) => {
    try {
      await AsyncStorage.setItem('@tokenUser', tokenUser);

      setToken(tokenUser);
      setIsSession(true);
    } catch (error) {
      console.error('Error al guardar la sesión:', error);
      throw error;
    }
  };

  // Cerrar sesión
  const logout = async () => {
    try {
      await AsyncStorage.removeItem('@tokenUser');

      setToken(null);
      setIsSession(false);
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      throw error;
    }
  };

  // Consultar la sesión al iniciar la aplicación
  useEffect(() => {
    isSessionData();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isSession,
        setIsSession,
        token,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook para utilizar el contexto
export const userAuthContext = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'userAuthContext debe utilizarse dentro de AuthProvider'
    );
  }

  return context;
};
