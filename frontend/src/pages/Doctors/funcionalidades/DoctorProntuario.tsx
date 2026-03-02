import { useState, useEffect } from 'react';
import api from '../../../utils/api';
import { Link } from 'react-router-dom';

interface Patient {
  patientId: string; 
  patientName: string;
}

interface MedicalDoc {
  _id: string;
  title: string;
  type: 'Prescription' | 'Certificate';
  createdAt: string;
}

function DoctorProntuario() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);
  const [documents, setDocuments] = useState<MedicalDoc[]>([]);

  useEffect(() => {
    api.get('/doctor/patient-list')
      .then(res => {
        const data = res.data as Patient[];
        const uniqueMap = new Map();
        
        data.forEach(item => {
          if (!uniqueMap.has(item.patientId)) {
            uniqueMap.set(item.patientId, item);
          }
        });

        setPatients(Array.from(uniqueMap.values()));
      })
      .catch(err => console.error("Erro ao carregar pacientes:", err));
  }, []);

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

 const handleDownload = async (docId: string) => {
  try {
    const response = await api.get(`/documents/download/${docId}`, {
      responseType: 'blob', 
    });
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `documento-${docId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (err) {
    console.error("Erro ao baixar PDF", err);
  }
};

  return (
    <section className="py-10 px-4 max-w-5xl mx-auto">
      <div className="mb-6">
        <Link to="/" className="text-[#095bb0] hover:underline font-medium flex items-center gap-2">
          &larr; Voltar para o Painel
        </Link>
      </div>

      <h1 className="text-3xl font-bold text-gray-900 mb-8">Prontuário e Documentos</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm h-fit">
          <h2 className="font-bold text-gray-700 mb-4 border-b pb-2">Meus Pacientes</h2>
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {patients.length > 0 ? (
              patients.map(p => (
                <button
                  key={p.patientId}
                  onClick={() => fetchDocuments(p.patientId)}
                  className={`w-full text-left p-3 rounded-xl transition-all font-medium ${
                    selectedPatient === p.patientId 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  {p.patientName}
                </button>
              ))
            ) : (
              <p className="text-gray-400 text-sm italic">Nenhum paciente na lista.</p>
            )}
          </div>
        </div>

        <div className="md:col-span-2 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm min-h-[400px]">
          <h2 className="font-bold text-gray-700 mb-4 border-b pb-2">Histórico de Documentos</h2>
          {selectedPatient ? (
            <div className="space-y-4">
              {documents.length > 0 ? (
                documents.map(doc => (
                  <div key={doc._id} className="flex justify-between items-center p-4 border border-gray-100 rounded-2xl hover:bg-gray-50 transition">
                    <div>
                      <p className="font-bold text-gray-900">{doc.title}</p>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        {doc.type === 'Certificate' ? 'Atestado' : 'Receita'} • {new Date(doc.createdAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <button 
                      onClick={() => handleDownload(doc._id)}
                      className="bg-blue-50 text-blue-600 px-4 py-2 rounded-xl font-bold text-xs hover:bg-blue-100 transition-colors border border-blue-100"
                    >
                      ABRIR PDF
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-20">
                   <p className="text-gray-400 italic">Nenhum atestado ou receita encontrado.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-gray-400 font-medium">Selecione um paciente ao lado para visualizar o prontuário.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default DoctorProntuario;