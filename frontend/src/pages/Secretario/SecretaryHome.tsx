import { useContext, useEffect, useState } from 'react';
import { Context } from '../../context/UserContext';
import ActionCard from '../../components/dashboard/ActionCard';
import StatCard from '../../components/dashboard/StatCard';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import useFlashMessage from '../../hooks/useFlashMessage';

function Home() {
  const { authenticated } = useContext(Context);

  const [dashboardData, setDashboardData] = useState({
    patients: 0,
    doctors: 0,
    visits: 0,
    userName: 'Colaborador'
  });
  const [pendingDocs, setPendingDocs] = useState<any[]>([]);
  const { setFlashMessage } = useFlashMessage();

  useEffect(() => {
    api.get('/secretary/dashboard/summary')
      .then((response) => {
        setDashboardData({
          patients: response.data.patientsCount || 0,
          doctors: response.data.doctorsCount || 0,
          visits: response.data.visitsCount || 0,
          userName: response.data.userName || 'Colaborador'
        });
      })
      .catch((err) => {
        console.error("Erro ao carregar dashboard:", err);
        const storedName = localStorage.getItem('userName');
        if (storedName) setDashboardData(prev => ({ ...prev, userName: storedName }));
      });

    api.get('/secretary/documents/pending')
      .then((response) => setPendingDocs(response.data.pendingDocs))
      .catch((err) => console.error("Erro ao carregar documentos pendentes:", err));
  }, []);

  const [confirmRejectId, setConfirmRejectId] = useState<string | null>(null);

  const handleDocumentAction = async (id: string, action: 'Approve' | 'Reject') => {
    if (action === 'Reject') {
      if (confirmRejectId !== id) {
        setConfirmRejectId(id);
        return;
      }
    }

    try {
      const response = await api.patch(`/secretary/documents/${id}/status`, { action });
      setFlashMessage(response.data.message, "success");
      setPendingDocs(prev => prev.filter(doc => doc._id !== id));
      if (action === 'Reject') setConfirmRejectId(null);
    } catch (error: any) {
      setFlashMessage(error.response?.data?.message || "Erro ao processar documento", "error");
    }
  };

  if (!authenticated) return null;

  return (
    <section className="py-10">
      <div className="max-w-5xl mx-auto mb-12 px-4">
        <div className="text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-medium text-gray-900">
            Secretaria JF Hospitalar
          </h1>
          <p className="mt-2 text-gray-600 text-base">
            Bem-vindo(a),
            <span className="text-gray-900 font-medium ml-1">
              {dashboardData.userName}
            </span>
          </p>
        </div>
      </div>

      {pendingDocs.length > 0 && (
        <div className="max-w-5xl mx-auto mb-10 px-4 animate-fade-in-up">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-xl shadow-sm">
            <div className="flex items-start">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-blue-500 mr-3 mt-0.5">
                <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM11.25 15a.75.75 0 0 0 1.5 0v-4.5a.75.75 0 0 0-1.5 0V15Zm.75-7.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z" clipRule="evenodd" />
              </svg>
              <div className="flex-1">
                <h3 className="text-blue-800 font-bold text-lg">Aprovações Pendentes</h3>
                <p className="text-blue-700 text-sm mt-1 mb-3">
                  Existem documentos aguardando autorização para emissão.
                </p>
                <div className="space-y-3">
                  {pendingDocs.map(doc => (
                    <div key={doc._id} className="bg-white p-3 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center text-sm text-gray-800 border border-blue-200 shadow-sm gap-3">
                      <span>
                        O <strong>Dr(a). {doc.doctor.name}</strong> solicitou a emissão de um(a) <strong>{doc.type === 'Prescription' ? 'Receita' : 'Atestado'}</strong> para o paciente <strong>{doc.patient.name}</strong>. Autoriza?
                      </span>
                      <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                        <button
                          onClick={() => handleDocumentAction(doc._id, 'Approve')}
                          className="flex-1 sm:flex-none px-4 py-1.5 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 transition-colors text-xs"
                        >
                          Sim
                        </button>
                        {confirmRejectId === doc._id ? (
                          <button
                            onClick={() => handleDocumentAction(doc._id, 'Reject')}
                            className="flex-1 sm:flex-none px-4 py-1.5 bg-blue-50 text-blue-600 border border-blue-200 rounded font-bold hover:bg-blue-100 transition-colors text-xs"
                          >
                            Confirmar
                          </button>
                        ) : (
                          <button
                            onClick={() => handleDocumentAction(doc._id, 'Reject')}
                            className="flex-1 sm:flex-none px-4 py-1.5 bg-blue-50 text-blue-600 border border-blue-200 rounded font-bold hover:bg-blue-100 transition-colors text-xs"
                          >
                            Não
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto mb-12 flex flex-col md:flex-row gap-6 items-center">

        <div className="w-full md:w-1/2">
          <Link to="/secretario/pacientes" className="block hover:-translate-y-1 hover:shadow-lg transition-all duration-300 rounded-xl">
            <StatCard
              label="Pacientes Cadastrados e Internação"
              value={dashboardData.patients}
              colorClass="bg-blue-100 text-blue-500"
              icon={
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                </svg>
              }
            />
          </Link>
        </div>

        <div className="w-full md:w-1/2 flex flex-col gap-3">
          <div className="bg-gray-50 py-3 px-5 rounded-xl border border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-gray-200 text-gray-600 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
                </svg>
              </div>
              <span className="text-gray-600 text-sm font-medium">Médicos Disponíveis</span>
            </div>
            <span className="text-xl font-bold text-gray-800">{dashboardData.doctors}</span>
          </div>

          <div className="bg-gray-50 py-3 px-5 rounded-xl border border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-gray-200 text-gray-600 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </div>
              <span className="text-gray-600 text-sm font-medium">Visitas Hoje</span>
            </div>
            <span className="text-xl font-bold text-gray-800">{dashboardData.visits}</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto">


        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ActionCard
            to="/secretario/paciente/novo"
            title="Novo Paciente"
            description="Cadastro de Novos Pacientes"
            colorClass="border-blue-500 text-blue-500"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3.75 15h2.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621.504-1.125 1.125-1.125h3c.621 0 1.125.504 1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125h2.25c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125H3.75a1.125 1.125 0 0 1-1.125-1.125v-1.5C2.625 15.504 3.129 15 3.75 15Z" />
              </svg>
            }
          />
          <ActionCard
            to="/secretario/medicos"
            title="Corpo Clínico"
            description="Cadastro e Gerenciamento de Médicos"
            colorClass="border-blue-500 text-blue-500"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Zm6-10.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm1.294 6.336a6.721 6.721 0 0 1-3.17.789 6.721 6.721 0 0 1-3.168-.789 3.376 3.376 0 0 1 6.338 0Z" />
              </svg>
            }
          />
          <ActionCard
            to="/secretario/agendar"
            title="Agendar Consulta"
            description="Marcar consulta para pacientes"
            colorClass="border-blue-500 text-blue-500"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
            }
          />
          <ActionCard
            to="/secretario/historico"
            title="Histórico de Pacientes"
            description="Consultas passadas dos pacientes"
            colorClass="border-blue-500 text-blue-500"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
            }
          />
          <ActionCard
            to="/secretario/proximas-consultas"
            title="Próximas Consultas"
            description="Agendamentos futuros do sistema"
            colorClass="border-blue-500 text-blue-500"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
              </svg>
            }
          />
          <ActionCard
            to="/visitas"
            title="Controle de Visitas"
            description="Gerenciamento de Permissão de Visitas"
            colorClass="border-blue-500 text-blue-500"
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