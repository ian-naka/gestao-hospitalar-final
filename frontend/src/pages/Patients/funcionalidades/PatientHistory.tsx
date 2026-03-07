import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../../utils/api';

interface HistoryItem {
  _id: string;
  date: string;
  status: string;
  notes?: string;
  doctor: {
    _id: string;
    name: string;
    specialties: string[];
    crm?: string;
  };
}

function PatientHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [pendingDocs, setPendingDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        //traz o array completo do paciente e os documentos
        const [appRes, docsRes] = await Promise.all([
          api.get('/patient/my-appointments'),
          api.get('/documents/my-docs')
        ]);

        const allAppointments = appRes.data.appointments || [];
        const allDocs = docsRes.data.docs || [];
        const pending = allDocs.filter((d: any) => d.status === 'Pending');

        //filtra apenas as consultas que o medico finalizou
        const completedAppointments = allAppointments.filter(
          (app: HistoryItem) => app.status === 'Completed'
        );

        //ordem mais recente para a mais antiga
        completedAppointments.sort((a: HistoryItem, b: HistoryItem) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );

        setHistory(completedAppointments);
        setPendingDocs(pending); // We need to store this in state
      } catch (error) {
        console.error("Erro ao buscar histórico:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  return (
    <section className="py-10 px-4 min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto">

        <div className="mb-6">
          <Link to="/" className="text-blue-600 hover:text-blue-800 font-medium transition-colors flex items-center gap-2">
            &larr; Voltar para a Home
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Meu Histórico Médico</h1>
          <p className="text-gray-600 mt-2">
            Acompanhe suas consultas passadas e as observações deixadas pelos seus médicos.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden mb-10">
          <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
            <h2 className="text-xl font-bold text-gray-800">Consultas Realizadas</h2>

            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">
              {history.length} Registro(s)
            </span>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex justify-center py-10">
                <p className="text-blue-500 font-medium animate-pulse">Buscando seu histórico...</p>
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
                            <p className="font-bold text-gray-900 text-lg leading-tight">Dr(a). {app.doctor.name}</p>

                            <p className="text-[11px] text-blue-600 font-bold uppercase tracking-widest mt-0.5">
                              {app.doctor.specialties?.join(', ')} {app.doctor.crm && `• CRM: ${app.doctor.crm}`}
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
                        {(() => {
                          //verifica se existe documento pendente do mesmo medico e mesmo dia
                          const appDateStr = new Date(app.date).toISOString().split('T')[0];
                          const hasPendingDoc = pendingDocs.some((doc: any) => {
                            const docDoctorId = doc.doctor._id || doc.doctor;
                            const docDateStr = new Date(doc.createdAt).toISOString().split('T')[0];
                            return docDoctorId === app.doctor._id && docDateStr === appDateStr;
                          });

                          if (hasPendingDoc) {
                            return <p className="text-gray-400 text-sm italic">As observações do médico estarão disponíveis após a secretaria autorizar a emissão do documento da consulta.</p>;
                          }

                          if (app.notes) {
                            return <p className="text-gray-800 text-sm whitespace-pre-wrap">{app.notes}</p>;
                          }

                          return <p className="text-gray-400 text-sm italic">O médico não registrou observações adicionais nesta consulta.</p>;
                        })()}
                      </div>

                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-100 border-dashed">
                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-gray-400"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
                </div>
                <h3 className="text-lg font-bold text-gray-700">Sem histórico</h3>
                <p className="text-gray-500 text-sm mt-1 max-w-sm mx-auto">Você ainda não possui consultas finalizadas no seu prontuário.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}

export default PatientHistory;