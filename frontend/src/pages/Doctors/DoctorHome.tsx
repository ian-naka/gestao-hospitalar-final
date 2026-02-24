import { useContext, useEffect, useState } from 'react';
import { Context } from '../../context/UserContext';
import ActionCard from '../../components/dashboard/ActionCard';
import api from '../../utils/api';

interface Patient {
  _id: string;
  name: string;
  room: string;
  allowVisits: boolean;
}

function DoctorHome() {
  const { authenticated, userRole } = useContext(Context);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctorInfo, setDoctorInfo] = useState({
    name: 'Médico',
    crm: '',
    specialty: '',
  });

  useEffect(() => {
    api.get('/doctor/dashboard/summary')
      .then((response) => {
        setPatients(response.data.patients);
        setDoctorInfo(response.data.doctor);
      })
      .catch((err) => console.error("Erro ao carregar dados do médico:", err));
  }, []);

  const toggleVisit = async (patientId: string, currentStatus: boolean) => {
    try {
      await api.patch(`/doctor/hospitalization/${patientId}`, { 
        receiveVisitors: !currentStatus 
      });

      setPatients(prev => prev.map(p => 
        p._id === patientId ? { ...p, allowVisits: !currentStatus } : p
      ));
    } catch (err) {
      console.error("Erro ao atualizar status de visita:", err);
    }
  };

  if (!authenticated || userRole !== 'Doctor') return null;

  return (
    <section className="py-10">
      {/* header de identificacaoo */}
      <div className="max-w-5xl mx-auto mb-10 px-4 flex items-center gap-5">
        <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
          {doctorInfo.name.charAt(0)}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dr(a). {doctorInfo.name}</h1>
          <p className="text-gray-600">CRM: {doctorInfo.crm} | {doctorInfo.specialty}</p>
        </div>
      </div>

      {/* grid de acoes */}
      <div className="max-w-5xl mx-auto mb-12 grid grid-cols-1 md:grid-cols-3 gap-6 px-4">
        <ActionCard 
          to="/medico/agenda"
          title="Agenda"
          description="Meus horários e slots"
          colorClass="border-blue-500 text-blue-500"
          icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>}
        />
        <ActionCard 
          to="/medico/documentos"
          title="Documentos"
          description="Emitir atestados e receitas"
          colorClass="border-blue-500 text-blue-500"
          icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>}
        />
        <ActionCard 
          to="/medico/pacientes"
          title="Pacientes"
          description="Prontuários e internações"
          colorClass="border-blue-500 text-blue-500"
          icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25V18a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18V8.25m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v2.25m18 0h-18" /></svg>}
        />
      </div>

      {/* tabela de controle de visitas */}
      <div className="max-w-5xl mx-auto px-4">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-800">Controle de Visitas (Meus Pacientes)</h2>
          </div>
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-sm uppercase">
              <tr>
                <th className="px-6 py-4 font-medium">Paciente</th>
                <th className="px-6 py-4 font-medium">Quarto</th>
                <th className="px-6 py-4 font-medium text-center">Status de Visita</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {patients.map((patient) => (
                <tr key={patient._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{patient.name}</td>
                  <td className="px-6 py-4 text-gray-600">{patient.room}</td>
                  <td className="px-6 py-4 flex justify-center">
                    <button 
                      onClick={() => toggleVisit(patient._id, patient.allowVisits)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                        patient.allowVisits 
                        ? 'bg-green-100 text-green-600 border border-green-200' 
                        : 'bg-red-100 text-red-600 border border-red-200'
                      }`}
                    >
                      {patient.allowVisits ? '✅ PERMITIDA' : '🚫 BLOQUEADA'}
                    </button>
                  </td>
                </tr>
              ))}
              {patients.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-10 text-center text-gray-400">Nenhum paciente internado sob sua responsabilidade.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default DoctorHome;