import api from '../utils/api';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useFlashMessage from './useFlashMessage';

export default function useAuth() {
  //verifica localStorage
  const [authenticated, setAuthenticated] = useState(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.defaults.headers.Authorization = `Bearer ${token}`;
      return true;
    }
    return false;
  });

  const [userRole, setUserRole] = useState<string | null>(localStorage.getItem('userRole'));

  const navigate = useNavigate();
  const { setFlashMessage } = useFlashMessage()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
 async function login(user: any) {
    let msgText = 'Login realizado com sucesso!';
    let msgType: 'success' | 'error' = 'success';

    try {
      const data = await api.post('/auth/login', user).then((response) => {
        return response.data;
      });

      await authUser(data);
    } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      msgText = error.response?.data?.message || 'Erro ao fazer login.';
      msgType = 'error';
    }

    setFlashMessage(msgText, msgType); 
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async function authUser(data: any) {
    setAuthenticated(true);
    setUserRole(data.role); 
    localStorage.setItem('token', data.token);
    localStorage.setItem('userRole', data.role); 
    api.defaults.headers.Authorization = `Bearer ${data.token}`;
    navigate('/');
  }

  function logout() {
    setFlashMessage('Você saiu do sistema.', 'success');
    setAuthenticated(false);
    localStorage.removeItem('token');
    
    api.defaults.headers.Authorization = null; 
    
    navigate('/login');
  }

  return { authenticated, userRole, login, logout };
}