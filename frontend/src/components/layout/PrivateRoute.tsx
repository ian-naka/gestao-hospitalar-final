import { useContext, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { Context } from '../../context/UserContext';

interface PrivateRouteProps {
  children: ReactNode;
  role?: 'Secretary' | 'Doctor' | 'Patient'; 
}

export function PrivateRoute({ children, role }: PrivateRouteProps) {
  const { authenticated, userRole } = useContext(Context);

  if (!authenticated) {
    return <Navigate to="/login" />;
  }

  if (role && userRole !== role) {
    return <Navigate to="/" />; 
  }

  return <>{children}</>;
}