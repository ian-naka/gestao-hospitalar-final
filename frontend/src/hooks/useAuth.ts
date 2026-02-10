import api from '../utils/api';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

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

  const navigate = useNavigate();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async function login(user: any) {
    try {
      const data = await api.post('/users/login', user).then((response) => {
        return response.data;
      });

      await authUser(data);
    } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      console.log(error.response?.data?.message);
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async function authUser(data: any) {
    setAuthenticated(true);
    localStorage.setItem('token', data.token);
    api.defaults.headers.Authorization = `Bearer ${data.token}`;
    navigate('/');
  }

  function logout() {
    setAuthenticated(false);
    localStorage.removeItem('token');
    
    api.defaults.headers.Authorization = null; 
    
    navigate('/login');
  }

  return { authenticated, login, logout };
}