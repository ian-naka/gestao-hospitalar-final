import { createContext, type ReactNode } from "react";
import useAuth from "../hooks/useAuth";

interface UserContextType {
  authenticated: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  login: (user: any) => void;
  logout: () => void;
}

//contexto vazio
const Context = createContext<UserContextType>({} as UserContextType);

function UserProvider({ children }: { children: ReactNode }) {

  const { authenticated, login, logout } = useAuth();

  return (
    <Context.Provider value={{ authenticated, login, logout }}>
      {children}
    </Context.Provider>
  );
}

export { Context, UserProvider };