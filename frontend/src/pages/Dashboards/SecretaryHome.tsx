import { useContext, useEffect, useState } from 'react';
import { Context } from '../../context/UserContext';
import ActionCard from '../../components/dashboard/ActionCard';
import StatCard from '../../components/dashboard/StatCard';

import api from '../../utils/api'; //importando a API

function Home() {
  const { authenticated } = useContext(Context);
  
  const [dashboardData, setDashboardData] = useState({
    patients: 0,
    doctors: 0,
    visits: 0,
    userName: 'Colaborador' 
  });

  useEffect(() => {
    api.get('/secretary/dashboard/summary')
      .then((response) => {
        setDashboardData(response.data);
      })
      .catch((err) => {
        console.error("Erro ao carregar dashboard:", err);
        const storedName = localStorage.getItem('userName');
        if(storedName) setDashboardData(prev => ({...prev, userName: storedName}));
      });
  }, []);

  if (!authenticated) return null;

  return (
    <section className="py-10">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Secretaria HospitalSys</h1>
        <p className="text-lg text-gray-500">
          Bem-vindo(a), <span className="font-semibold text-gray-800">{dashboardData.userName}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-5xl mx-auto">
        <StatCard 
          label="Pacientes Totais" 
          value={dashboardData.patients} 
          colorClass="bg-blue-100 text-blue-600"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
            </svg>
          }
        />
        <StatCard 
          label="Médicos Ativos" 
          value={dashboardData.doctors} 
          colorClass="bg-green-100 text-green-600"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
            </svg>
          }
        />
        <StatCard 
          label="Visitas Hoje" 
          value={dashboardData.visits} 
          colorClass="bg-orange-100 text-orange-600"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          }
        />
      </div>

      <div className="max-w-5xl mx-auto">
        <h2 className="text-xl font-semibold text-gray-800 mb-6 text-center md:text-left border-l-4 border-gray-800 pl-3 md:ml-1">
          Acesso Rápido
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ActionCard 
            to="/pacientes"
            title="Novo Paciente"
            description="Inicie a triagem, cadastre dados pessoais e gere a ficha médica."
            colorClass="border-blue-500 text-blue-500"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3.75 15h2.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621.504-1.125 1.125-1.125h3c.621 0 1.125.504 1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125h2.25c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125H3.75a1.125 1.125 0 0 1-1.125-1.125v-1.5C2.625 15.504 3.129 15 3.75 15Z" />
              </svg>
            }
          />
          <ActionCard 
            to="/medicos"
            title="Corpo Clínico"
            description="Gerencie especialidades, cadastre novos doutores e verifique escalas."
            colorClass="border-green-500 text-green-500"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Zm6-10.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm1.294 6.336a6.721 6.721 0 0 1-3.17.789 6.721 6.721 0 0 1-3.168-.789 3.376 3.376 0 0 1 6.338 0Z" />
              </svg>
            }
          />
          <ActionCard 
            to="/visitas"
            title="Controle de Visitas"
            description="Verifique permissões de acesso e registre a entrada de visitantes."
            colorClass="border-orange-500 text-orange-500"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
              </svg>
            }
          />
        </div>
      </div>
    </section>
  );
}

export default Home;