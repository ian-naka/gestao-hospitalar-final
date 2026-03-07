import { useContext, useEffect, useState } from 'react';
import { Context } from '../../context/UserContext';
import ActionCard from '../../components/dashboard/ActionCard';
import api from '../../utils/api';
import { formatCPF } from '../../utils/formatters';
import useFlashMessage from '../../hooks/useFlashMessage'; 
import { AxiosError } from 'axios';
import { Link } from 'react-router-dom'; 

interface Appointment {
  _id: string;
  date: string;
  status: string;
  canceledBy?: string;
  doctor: {
    name: string;
    specialties: string[];
  };
}

function PatientHome() {
  const { authenticated, userRole } = useContext(Context);
  const { setFlashMessage } = useFlashMessage(); 
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [canceledAlerts, setCanceledAlerts] = useState<Appointment[]>([]);
  const [patientInfo, setPatientInfo] = useState({
    name: 'Paciente',
    cpf: '',
    medicalInsurance: '',
    image: '',
  });

  useEffect(() => {
    api.get('/auth/checkuser')
      .then((response) => {
        setPatientInfo({
          name: response.data.name,
          cpf: formatCPF(response.data.cpf),
          medicalInsurance: response.data.medicalInsurance || 'Particular',
          image: response.data.image || ''
        });
      })
      .catch((err) => console.error("Erro ao carregar perfil:", err));

    api.get('/patient/my-appointments')
      .then((response) => {
        const today = new Date();
        const tzOffset = today.getTimezoneOffset() * 60000;
        const localTodayStr = (new Date(Date.now() - tzOffset)).toISOString().split('T')[0];
        
        const dismissedAlerts = JSON.parse(localStorage.getItem('dismissedAlerts') || '[]');
        
        const scheduled = response.data.appointments.filter(
          (app: Appointment) => {
            const appDateStr = app.date.split('T')[0];
            return app.status === 'Scheduled' && appDateStr >= localTodayStr;
          }
        );
        
        const canceled = response.data.appointments.filter(
          (app: Appointment) => {
            const appDateStr = app.date.split('T')[0];
            return app.status === 'Canceled' && 
                   app.canceledBy !== 'Patient' &&     
                   appDateStr >= localTodayStr &&       
                   !dismissedAlerts.includes(app._id);
          }
        );

        setAppointments(scheduled);
        setCanceledAlerts(canceled);
      })
      .catch((err) => console.error("Erro ao carregar consultas:", err));
      
  }, []); 

  const cancelAppointment = async (id: string) => {
    try {
      const response = await api.patch(`/patient/cancel/${id}`);
      setAppointments(prev => prev.filter(app => app._id !== id));
      setFlashMessage(response.data.message || "Consulta cancelada com sucesso.", "success");
    } catch (err: unknown) {
      const error = err as AxiosError<{ message: string }>;
      const msg = error.response?.data?.message || "Erro ao cancelar consulta.";
      setFlashMessage(msg, "error");
    }
  };

  if (!authenticated || userRole !== 'Patient') return null;

  const dismissAlert = (id: string) => {
    setCanceledAlerts(prev => prev.filter(app => app._id !== id));
    const dismissed = JSON.parse(localStorage.getItem('dismissedAlerts') || '[]');
    localStorage.setItem('dismissedAlerts', JSON.stringify([...dismissed, id]));
  };

  if (!authenticated || userRole !== 'Patient') return null;

  return (
    <section className="py-10">
      
      {canceledAlerts.length > 0 && (
        <div className="max-w-5xl mx-auto mb-10 px-4 animate-fade-in-up">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-xl shadow-sm">
            <div className="flex items-start">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-blue-500 mr-3 mt-0.5">
                <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM11.25 15a.75.75 0 0 0 1.5 0v-4.5a.75.75 0 0 0-1.5 0V15Zm.75-7.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z" clipRule="evenodd" />
              </svg>
              <div className="flex-1">
                <h3 className="text-blue-800 font-bold text-lg">Aviso Importante</h3>
                <p className="text-blue-700 text-sm mt-1">
                  Você possui agendamentos que foram <span className="font-bold underline">cancelados pelo médico ou pela clínica</span>.
                </p>
                <ul className="mt-3 space-y-2">
                  {canceledAlerts.map(alert => {
                    const alertDate = new Date(alert.date);
                    return (
                      <li key={alert._id} className="bg-blue-100/50 p-3 rounded flex justify-between items-center text-sm text-blue-800 border border-blue-200">
                        <span>
                          Sua consulta com <strong>Dr(a). {alert.doctor.name}</strong>, agendada para o dia <strong>{alertDate.toLocaleDateString('pt-BR')} às {String(alertDate.getUTCHours()).padStart(2, '0')}:{String(alertDate.getUTCMinutes()).padStart(2, '0')}</strong>, foi cancelada.
                        </span>
                        <button 
                          onClick={() => dismissAlert(alert._id)}
                          className="ml-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-blue-200 text-blue-500 hover:text-blue-800 transition-colors font-bold"
                          title="Remover aviso"
                        >
                          ✕
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto mb-10 px-4 flex items-center gap-5">
        <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-blue-500 flex items-center justify-center bg-gray-100 shadow-sm">
          {patientInfo.image ? (
            <img 
              src={`${import.meta.env.VITE_API_URL}/uploads/users/${patientInfo.image}`} 
              alt={patientInfo.name} 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="bg-blue-500 w-full h-full flex items-center justify-center text-white text-3xl font-bold">
              {patientInfo.name.charAt(0)}
            </div>
          )}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Olá, {patientInfo.name.split(' ')[0]}!</h1>
          <p className="text-gray-600 font-medium italic">CPF: {patientInfo.cpf} | Convênio: <span className="text-blue-600 font-bold">{patientInfo.medicalInsurance}</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        <ActionCard 
          to="/paciente/consulta"
          title="Agendar Consulta"
          description="Encontre horários livres"
          colorClass="border-blue-500 text-blue-500"
          icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>}
        />
        <ActionCard 
          to="/paciente/documentos"
          title="Meus Documentos"
          description="Receitas e Atestados"
          colorClass="border-blue-500 text-blue-500"
          icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>}
        />
        <ActionCard 
          to="/paciente/historico"
          title="Histórico Médico"
          description="Minhas consultas passadas"
          colorClass="border-blue-500 text-blue-500"
          icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>}
        />
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden mb-10">
        <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Minhas Próximas Consultas</h2>
            <p className="text-sm text-gray-500">Acompanhe seus horários agendados</p>
          </div>
          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">
            {appointments.length} Agendada(s)
          </span>
        </div>
        
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {appointments.map((app) => {
            const dateObj = new Date(app.date);
            return (
              <div key={app._id} className="flex items-center justify-between p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">Dr(a). {app.doctor.name}</p>
                    <p className="text-xs text-gray-500 font-medium italic">
                      {dateObj.toLocaleDateString('pt-BR')} às {dateObj.getUTCHours().toString().padStart(2, '0')}:{dateObj.getUTCMinutes().toString().padStart(2, '0')}
                    </p>
                    <p className="text-[10px] text-blue-600 font-bold uppercase tracking-tight">{app.doctor.specialties?.join(', ')}</p>
                  </div>
                </div>
                <button 
                  onClick={() => cancelAppointment(app._id)}
                  className="px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest bg-red-50 text-red-600 hover:bg-red-100 transition-all shadow-sm"
                >
                  Desmarcar
                </button>
              </div>
            );
          })}
          {appointments.length === 0 && (
            <div className="col-span-2 text-center py-10">
               <p className="text-gray-400 text-sm italic">Você não possui consultas agendadas no momento.</p>
               <Link to="/paciente/consulta" className="mt-4 inline-block text-blue-600 font-bold text-sm hover:underline">
                 Agendar minha primeira consulta agora
               </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default PatientHome;