import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../../utils/api';

interface HistoryItem {
  _id: string;
  date: string;
  status: string;
  notes?: string;
  doctor: {
    name: string;
    specialties: string[];
    crm?: string;
  };
}

interface Patient {
  _id: string;
  name: string;
  cpf: string;
}

function SecretaryHistory() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    //busca todos os pacientes
    api.get('/secretary/all-patients')
      .then((response) => setPatients(response.data.patients || response.data))
      .catch((err) => console.error("Erro ao carregar pacientes", err));
  }, []);

  useEffect(() => {
    if (!selectedPatient) {
      setHistory([]);
      setHasSearched(false);
      return;
    }

    const fetchHistory = async () => {
      setLoading(true);
      setHasSearched(true);
      try {
        const response = await api.get(`/secretary/patient-history/${selectedPatient}`);
        const completedAppointments = response.data.history || [];

        //ordem decrescente
        completedAppointments.sort((a: HistoryItem, b: HistoryItem) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );

        setHistory(completedAppointments);
      } catch (error) {
        console.error("Erro ao buscar histórico:", error);
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [selectedPatient]);

  return (
    <section className="py-10 px-4 min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto">
        
        <div className="mb-6">
          <Link to="/" className="text-blue-600 hover:text-blue-800 font-medium transition-colors flex items-center gap-2">
            &larr; Voltar para a Home
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Histórico de Pacientes</h1>
          <p className="text-gray-600 mt-2">
            Selecione um paciente para visualizar suas consultas passadas e as observações.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm mb-10">
          <label className="block text-sm font-bold text-gray-700 mb-2">Selecione o Paciente</label>
          <select 
            value={selectedPatient} 
            onChange={(e) => setSelectedPatient(e.target.value)} 
            className="w-full p-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="" disabled>Selecione um paciente...</option>
            {patients.map(pat => (
              <option key={pat._id} value={pat._id}>
                {pat.name} {pat.cpf && `(CPF: ${pat.cpf})`}
              </option>
            ))}
          </select>
        </div>

        {selectedPatient && (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden mb-10 animate-fade-in-up">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h2 className="text-xl font-bold text-gray-800">Consultas Realizadas</h2>
        
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">
                {history.length} Registro(s)
              </span>
            </div>

            <div className="p-6">
              {loading ? (
                <div className="flex justify-center py-10">
                  <p className="text-blue-500 font-medium animate-pulse">Buscando histórico...</p>
                </div>
              ) : history.length > 0 ? (
                <div className="grid gap-6">
                  {history.map((app) => {
                    const dateObj = new Date(app.date);
                    return (
                      <div key={app._id} className="p-5 bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all animate-fade-in-up">
                        
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold shrink-0">
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" /></svg>
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 text-lg leading-tight">Dr(a). {app.doctor?.name || 'Médico não encontrado'}</p>
                          
                              <p className="text-[11px] text-blue-600 font-bold uppercase tracking-widest mt-0.5">
                                {app.doctor?.specialties?.join(', ')} {app.doctor?.crm && `• CRM: ${app.doctor.crm}`}
                              </p>
                            </div>
                          </div>
                          
                          <div className="text-left sm:text-right">
                            <span className="inline-block bg-gray-100 text-gray-700 px-3 py-1 rounded-lg text-sm font-bold border border-gray-200">
                              {dateObj.toLocaleDateString('pt-BR')} às {String(dateObj.getUTCHours()).padStart(2, '0')}:{String(dateObj.getUTCMinutes()).padStart(2, '0')}
                            </span>
                          </div>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Evolução / Observações do Médico:</h3>
                          {app.notes ? (
                            <p className="text-gray-800 text-sm whitespace-pre-wrap">{app.notes}</p>
                          ) : (
                            <p className="text-gray-400 text-sm italic">O médico não registrou observações adicionais nesta consulta.</p>
                          )}
                        </div>

                      </div>
                    );
                  })}
                </div>
              ) : hasSearched && (
                <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-100 border-dashed">
                   <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-gray-400"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
                   </div>
                   <h3 className="text-lg font-bold text-gray-700">Sem histórico</h3>
                   <p className="text-gray-500 text-sm mt-1 max-w-sm mx-auto">Este paciente ainda não possui consultas finalizadas no prontuário.</p>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </section>
  );
}

export default SecretaryHistory;
