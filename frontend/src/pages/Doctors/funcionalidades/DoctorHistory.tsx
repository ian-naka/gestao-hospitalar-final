import { useState, useEffect } from 'react';
import api from '../../../utils/api';
import { Link } from 'react-router-dom';
import { baseButtonStyle } from '../../../utils/buttonStyle';
import { sanitizeSearchInput } from '../../../utils/formatters';

//funcao de download do utilitario
import { downloadBlobFile } from '../../../utils/doctorUtils';

interface Patient {
  patientId: string;
  patientName: string;
}

interface MedicalDoc {
  _id: string;
  title: string;
  type: 'Prescription' | 'Certificate';
  createdAt: string;
  status?: string;
}

function DoctorHistory() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);
  const [documents, setDocuments] = useState<MedicalDoc[]>([]);

  interface AppointmentResponse {
    status: string;
    patient?: {
      _id: string;
      name: string;
    };
  }

  useEffect(() => {
    api.get('/patient/my-appointments')
      .then(res => {
        const appointments = res.data.appointments || [];
        const uniqueMap = new Map();

        appointments.forEach((app: AppointmentResponse) => {
          if (app.status !== 'Canceled' && app.patient) {
            if (!uniqueMap.has(app.patient._id)) {
              uniqueMap.set(app.patient._id, {
                patientId: app.patient._id,
                patientName: app.patient.name
              });
            }
          }
        });

        setPatients(Array.from(uniqueMap.values()));
      })
      .catch(err => console.error("Erro ao carregar pacientes:", err));
  }, []);

  const filteredPatients = patients.filter(p =>
    p.patientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const fetchDocuments = async (patientId: string) => {
    if (!patientId || patientId === "undefined") return;
    setSelectedPatient(patientId);
    try {
      const res = await api.get(`/documents/doctor/${patientId}`);
      setDocuments(res.data);
    } catch (err) {
      console.error("Erro ao buscar documentos", err);
    }
  };

  const handleDownload = async (docId: string, docTitle: string) => {
    try {
      const response = await api.get(`/documents/download/${docId}`, {
        responseType: 'blob', 
      });

      downloadBlobFile(response, docTitle);
    } catch (err) {
      console.error("Erro ao baixar o arquivo PDF", err);
      alert("Erro ao baixar o documento. Verifique se ele já foi aprovado.");
    }
  };

  const cssBotao = baseButtonStyle

  return (
    <section className="py-10 px-4 max-w-6xl mx-auto">

      <div className="mb-6">
        <Link to="/" className="text-[#095bb0] hover:underline font-medium flex items-center gap-2">
          &larr; Voltar para o Painel
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Prontuário e Documentos</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm h-fit">
          <h2 className="font-bold text-gray-700 mb-4 border-b pb-2 text-lg">Meus Pacientes</h2>

          <div className="relative mb-4">
            <input
              type="text"
              placeholder="Buscar paciente..."
              value={searchTerm}
              onChange={(e) => {
                const sanitized = sanitizeSearchInput(e.target.value);
                setSearchTerm(sanitized);
              }}
              className="w-full p-2.5 pl-9 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#095bb0] outline-none text-sm" />
            <svg className="w-4 h-4 absolute left-3 top-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredPatients.map(p => (
              <button
                key={p.patientId}
                onClick={() => fetchDocuments(p.patientId)}
                className={`w-full text-left p-3 rounded-xl transition-all font-medium border ${selectedPatient === p.patientId
                    ? 'bg-[#095bb0] text-white border-[#095bb0] shadow-md'
                    : 'hover:bg-gray-100 text-gray-700 border-transparent'
                  }`}
              >
                {p.patientName}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-2 flex flex-col">

          <div className="flex justify-end mb-2 pr-6">
            <Link
              to="/medico/documentos"
              className="text-[#095bb0] hover:underline font-bold text-sm flex items-center gap-1"
            >
              + Emitir Novo Documento
            </Link>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm min-h-[500px]">
            <h2 className="font-bold text-gray-700 mb-4 border-b pb-2 text-lg">Histórico de Documentos</h2>

            {selectedPatient ? (
              <div className="space-y-4">
                {documents.length > 0 ? (
                  documents.map(doc => (
                    <div key={doc._id} className="flex justify-between items-center p-5 border border-gray-100 rounded-2xl bg-gray-50/30 hover:bg-gray-50 transition">
                      <div>
                        <p className="font-bold text-gray-900 text-lg">{doc.title}</p>
                        <p className="text-xs font-bold text-[#095bb0] uppercase tracking-wider">
                          {doc.type === 'Certificate' ? 'Atestado' : 'Receita'} • {new Date(doc.createdAt).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                      {doc.status === 'Pending' ? (
                        <span className="px-6 py-2 text-gray-400 italic text-sm font-bold uppercase tracking-widest">
                          Pendente
                        </span>
                      ) : doc.status === 'Rejected' ? (
                        <span className="px-6 py-2 text-red-500 italic text-sm font-bold uppercase tracking-widest">
                          Rejeitado
                        </span>
                      ) : (
                        <button
                          onClick={() => handleDownload(doc._id, doc.title)}
                          className={`${cssBotao} px-6 py-2 rounded-lg text-xs uppercase tracking-widest`}
                        >
                          Abrir PDF
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-20 text-gray-400 italic">
                    Nenhum documento emitido para este paciente.
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full py-20 text-gray-400">
                <p className="font-medium">Selecione um paciente para visualizar o histórico.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default DoctorHistory;