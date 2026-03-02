import { useContext, useEffect, useState } from 'react';
import { Context } from '../../context/UserContext';
import ActionCard from '../../components/dashboard/ActionCard';
import api from '../../utils/api';

interface Patient {
  _id: string;
  name: string;
  room: string;
  allowVisits: boolean;
  type?: string;
}

function DoctorHome() {
  const { authenticated, userRole } = useContext(Context);
  const [hospitalized, setHospitalized] = useState<Patient[]>([]);
  const [doctorInfo, setDoctorInfo] = useState({
    name: 'Médico',
    crm: '',
    specialty: '',
    image: '',
  });

  useEffect(() => {
    api.get('/doctor/dashboard/summary')
      .then((response) => {
        //ajuste para as novas chaves do seu backend
        setHospitalized(response.data.hospitalizedPatients || []);
        setDoctorInfo({
          name: response.data.doctor.name,
          crm: response.data.doctor.crm,
          specialty: response.data.doctor.specialty || 'Clínico Geral',
          image: response.data.doctor.image || ''
        });
      })
      .catch((err) => console.error("Erro ao carregar dados do médico:", err));
  }, []);

  const toggleVisit = async (patientId: string, currentStatus: boolean) => {
    try {
      await api.patch(`/doctor/hospitalization/${patientId}`, { 
        receiveVisitors: !currentStatus 
      });

      setHospitalized(prev => prev.map(p => 
        p._id === patientId ? { ...p, allowVisits: !currentStatus } : p
      ));
    } catch (err) {
      console.error("Erro ao atualizar status de visita:", err);
    }
  };

  if (!authenticated || userRole !== 'Doctor') return null;

  return (
    <section className="py-10">
      <div className="max-w-5xl mx-auto mb-10 px-4 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-blue-500 flex items-center justify-center bg-gray-100 shadow-sm">
          {doctorInfo.image ? (
            <img 
              src={`${import.meta.env.VITE_API_URL}/uploads/users/${doctorInfo.image}`} 
              alt={doctorInfo.name} 
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <div className="bg-blue-500 w-full h-full flex items-center justify-center text-white text-2xl font-bold">
              {doctorInfo.name.charAt(0)}
            </div>
          )}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dr(a). {doctorInfo.name}</h1>
          <p className="text-gray-600 font-medium">CRM: {doctorInfo.crm} | {doctorInfo.specialty}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        <ActionCard 
          to="/medico/agenda"
          title="Agenda"
          description="Consultas de hoje"
          colorClass="border-blue-500 text-blue-500"
          icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>}
        />
        <ActionCard 
          to="/medico/documentos"
          title="Documentos"
          description="Receitas e atestados"
          colorClass="border-blue-500 text-blue-500"
          icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>}
        />
        <ActionCard 
          to="/medico/prontuario"
          title="Prontuário"
          description="Histórico de saúde"
          colorClass="border-blue-500 text-blue-500"
          icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18V6a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 6v1.5m-18 0h18" /></svg>}
        />
      </div>
     <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden mb-10">
  <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
    <div>
      <h2 className="text-xl font-bold text-gray-800">Gestão de Pacientes Internados</h2>
      <p className="text-sm text-gray-500">Controle de leitos e permissões de visita</p>
    </div>
    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">
      {hospitalized.length} Pacientes
    </span>
  </div>
  
  <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
    {hospitalized.map((patient) => (
      <div key={patient._id} className="flex items-center justify-between p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold">
            {patient.name.charAt(0)}
          </div>
          <div>
            <p className="font-bold text-gray-900">{patient.name}</p>
            <p className="text-xs text-gray-500 font-medium">Leito: <span className="text-blue-600">{patient.room}</span></p>
          </div>
        </div>
        <button 
          onClick={() => toggleVisit(patient._id, patient.allowVisits)}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm ${
            patient.allowVisits 
            ? 'bg-green-100 text-green-700 hover:bg-green-200' 
            : 'bg-red-300 text-red-900 hover:bg-red-400'
          }`}
        >
          {patient.allowVisits ? 'Visita Liberada' : 'Visita Bloqueada'}
        </button>
      </div>
    ))}
    {hospitalized.length === 0 && (
      <p className="text-gray-400 text-sm col-span-2 text-center py-10 italic">Nenhum paciente internado sob seus cuidados.</p>
    )}
  </div>
</div>
    </section>
  );
}

export default DoctorHome;