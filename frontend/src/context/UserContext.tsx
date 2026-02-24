import { createContext, type ReactNode } from "react";
import useAuth from "../hooks/useAuth";

interface UserContextType {
  authenticated: boolean;
  userRole: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  login: (user: any) => void;
  logout: () => void;
}

//contexto vazio
const Context = createContext<UserContextType>({} as UserContextType);

function UserProvider({ children }: { children: ReactNode }) {

  const { authenticated, userRole, login, logout } = useAuth();

  return (
    <Context.Provider value={{ authenticated, userRole, login, logout }}>
      {children}
    </Context.Provider>
  );
}

export { Context, UserProvider };