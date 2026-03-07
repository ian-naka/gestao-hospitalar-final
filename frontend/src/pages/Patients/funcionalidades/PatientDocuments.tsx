import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../../utils/api';
import useFlashMessage from '../../../hooks/useFlashMessage';

//utilitario de download do médico
import { downloadBlobFile } from '../../../utils/doctorUtils';

interface DocumentItem {
  _id: string;
  title: string;
  type: 'Prescription' | 'Certificate';
  createdAt: string;
  doctor: { name: string; crm: string };
}

function PatientDocuments() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { setFlashMessage } = useFlashMessage();

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const response = await api.get('/documents/my-docs');
        const docsData = response.data.docs || response.data;
        
        //ordena por data mais recente e filtra os não aprovados
        if (Array.isArray(docsData)) {
          const approvedDocs = docsData.filter((doc: any) => doc.status === 'Approved');
          const sortedDocs = approvedDocs.sort((a: any, b: any) => 
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setDocuments(sortedDocs);
        } else {
          setDocuments([]);
        }
      } catch (error) {
        console.error("Erro ao buscar documentos:", error);
        setFlashMessage("Erro ao carregar seus documentos.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchDocuments();
  }, [setFlashMessage]);

  const handleDownload = async (docId: string, docTitle: string) => {
    try {
      const response = await api.get(`/documents/download/${docId}`, {
        responseType: 'blob', 
      });

      downloadBlobFile(response, docTitle);
      setFlashMessage("Download iniciado com sucesso!", "success");
    } catch {
      setFlashMessage("Erro ao baixar o arquivo PDF. Tente novamente.", "error");
    }
  };

  return (
    <section className="py-10 px-4 min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link to="/" className="text-blue-600 hover:text-blue-800 font-medium transition-colors flex items-center gap-2">
            &larr; Voltar para a Home
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Meus Documentos</h1>
          <p className="text-gray-600 mt-2">
            Acesse e baixe suas receitas médicas e atestados emitidos durante suas consultas.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden mb-10">
          <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
            <div>
              <h2 className="text-xl font-bold text-gray-800">Histórico de Emissões</h2>
            </div>
            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">
              {documents.length} Documento(s)
            </span>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex justify-center py-10">
                <p className="text-blue-500 font-medium animate-pulse">Carregando seus documentos...</p>
              </div>
            ) : documents.length > 0 ? (
              <div className="grid gap-4">
                {documents.map((doc) => {
                  const dateObj = new Date(doc.createdAt);
                  const isPrescription = doc.type === 'Prescription';

                  return (
                    <div key={doc._id} className="flex flex-col sm:flex-row sm:items-center justify-between p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all gap-4">
                      
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 font-bold ${isPrescription ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'}`}>
                          {isPrescription ? (
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
                          )}
                        </div>
                        
                        <div>
                          <p className="font-bold text-gray-900 text-lg leading-tight">{doc.title}</p>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold tracking-wider ${isPrescription ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                              {isPrescription ? 'Receita Médica' : 'Atestado'}
                            </span>
                            <span className="text-xs text-gray-500 font-medium">
                              • Emitido em {dateObj.toLocaleDateString('pt-BR')}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-2">
                            Dr(a). {doc.doctor?.name} <span className="text-xs text-gray-400">(CRM: {doc.doctor?.crm})</span>
                          </p>
                        </div>
                      </div>

                      <button 
                        onClick={() => handleDownload(doc._id, doc.title)}
                        className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
                        Baixar PDF
                      </button>

                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-100 border-dashed">
                 <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-gray-400"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>
                 </div>
                 <h3 className="text-lg font-bold text-gray-700">Nenhum documento disponível</h3>
                 <p className="text-gray-500 text-sm mt-1 max-w-sm mx-auto">Você ainda não possui receitas médicas ou atestados vinculados ao seu prontuário.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}

export default PatientDocuments;