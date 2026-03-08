import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../../utils/api';
import useFlashMessage from '../../../hooks/useFlashMessage';
import { sanitizeSearchInput } from '../../../utils/formatters';

interface AppointmentType {
  _id: string;
  date: string;
  patient: { _id: string; name: string };
  doctor: { _id: string; name: string };
  notes?: string;
}

function SecretaryNext() {
  const [appointments, setAppointments] = useState<AppointmentType[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const { setFlashMessage } = useFlashMessage();

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await api.get('/secretary/all-appointments');
        setAppointments(response.data.appointments || []);
      } catch (error) {
        console.error("Erro ao buscar as próximas consultas:", error);
        setFlashMessage("Erro ao buscar as consultas agendadas.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [setFlashMessage]);

  // CORREÇÃO: Blindagem do filtro para impedir o crash caso o médico tenha sido deletado
  const filteredAppointments = appointments.filter((app) => {
    const docName = app.doctor?.name || '';
    const patName = app.patient?.name || '';
    const search = searchTerm.toLowerCase();

    return docName.toLowerCase().includes(search) || patName.toLowerCase().includes(search);
  });

  return (
    <section className="py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <Link to="/" className="text-[#095bb0] hover:underline font-medium flex items-center gap-2 w-fit">
            &larr; Voltar para a Home
          </Link>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <h1 className="text-3xl font-bold text-gray-900">Próximas Consultas Agendadas</h1>

          <div className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="Buscar por médico ou paciente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(sanitizeSearchInput(e.target.value))}
              className="w-full p-3 pl-10 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#095bb0] outline-none transition-shadow"
            />
            <svg className="w-5 h-5 absolute left-3 top-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#095bb0]"></div>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-semibold">Data / Hora</th>
                  <th className="px-6 py-4 font-semibold">Paciente</th>
                  <th className="px-6 py-4 font-semibold">Médico</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredAppointments.length > 0 ? (
                  filteredAppointments.map((app) => {
                    const appDate = new Date(app.date);

                    const appDateISO = app.date.split('T')[0];
                    const localNow = new Date();
                    localNow.setMinutes(localNow.getMinutes() - localNow.getTimezoneOffset());
                    const todayISO = localNow.toISOString().split('T')[0];
                    const isToday = appDateISO === todayISO;

                    return (
                      <tr key={app._id} className={`hover:bg-gray-50 transition-colors ${isToday ? 'bg-blue-50/30' : ''}`}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="font-medium text-gray-900">
                              {appDate.toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                            </span>
                            <span className="text-sm text-gray-500">
                              {appDate.toLocaleTimeString('pt-BR', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">
                            {app.patient?.name || 'Paciente Removido'}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm">
                            Dr(a). <span className="font-medium text-gray-900">{app.doctor?.name || 'Médico Removido'}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-20 text-center text-gray-500 bg-gray-50/50">
                      <div className="flex flex-col items-center gap-2">
                        <svg className="w-12 h-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p className="font-medium">Nenhuma consulta encontrada.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}

export default SecretaryNext;