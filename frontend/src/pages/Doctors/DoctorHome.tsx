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
  });

  useEffect(() => {
    api.get('/doctor/dashboard/summary')
      .then((response) => {
        //ajuste para as novas chaves do seu backend
        setHospitalized(response.data.hospitalizedPatients || []);
        setDoctorInfo({
          name: response.data.doctor.name,
          crm: response.data.doctor.crm,
          specialty: response.data.doctor.specialty || 'Clínico Geral' 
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
      {/* header de identificacao */}
      <div className="max-w-5xl mx-auto mb-10 px-4 flex items-center gap-5">
        <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
          {doctorInfo.name.charAt(0)}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dr(a). {doctorInfo.name}</h1>
          <p className="text-gray-600">CRM: {doctorInfo.crm} | {doctorInfo.specialty}</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto mb-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-4">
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
        <ActionCard 
          to="/medico/internacao"
          title="Internação"
          description="Gestão de leitos"
          colorClass="border-blue-500 text-blue-500"
          icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25V18a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18V8.25m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v2.25m18 0h-18" /></svg>}
        />
      </div>
      <div className="max-w-5xl mx-auto px-4">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-800">Gestão de Pacientes Internados</h2>
          </div>
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            {hospitalized.map((patient) => (
              <div key={patient._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div>
                  <p className="font-bold text-gray-900">{patient.name}</p>
                  <p className="text-sm text-gray-500">Quarto: {patient.room}</p>
                </div>
                <button 
                  onClick={() => toggleVisit(patient._id, patient.allowVisits)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                    patient.allowVisits 
                    ? 'bg-green-100 text-green-700 border border-green-200' 
                    : 'bg-red-100 text-red-700 border border-red-200'
                  }`}
                >
                  {patient.allowVisits ? 'Visita Liberada' : 'Visita Bloqueada'}
                </button>
              </div>
            ))}
            {hospitalized.length === 0 && (
              <p className="text-gray-400 text-sm col-span-2 text-center py-4">Nenhum paciente sob internação no momento.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default DoctorHome;