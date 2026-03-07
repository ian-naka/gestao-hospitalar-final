import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../../utils/api';
import useFlashMessage from '../../../hooks/useFlashMessage';

//importando o utilitario de download
import { downloadBlobFile } from '../../../utils/doctorUtils';
import { sanitizeMedicalText } from '../../../utils/formatters';

interface Patient {
  _id: string;
  name: string;
  type?: string;
}

interface DocumentItem {
  _id: string;
  title: string;
  type: 'Prescription' | 'Certificate';
  createdAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  patient: { name: string };
}

//interface para evitar o erro de 'any' no catch
interface AxiosErrorResponse {
  response?: {
    data?: {
      message?: string;
    };
  };
}

function DoctorDocuments() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const { setFlashMessage } = useFlashMessage();

  //estados do formulario
  const [selectedPatient, setSelectedPatient] = useState('');
  const [type, setType] = useState<'Prescription' | 'Certificate'>('Prescription');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  //busca dados iniciais unificando as listas de internados e consultas conforme o novo backend
  const fetchInitialData = useCallback(async () => {
    try {
      const [summaryRes, docsRes] = await Promise.all([
        api.get('/doctor/dashboard/summary'),
        api.get('/documents/my-docs')
      ]);
      
      // criamos uma lista bruta com todos os registros vindos do backend restritos à agenda do dia
      const rawPatients = [
        ...(summaryRes.data.dailySchedule || [])
      ];
      
      //usamos um Map onde a chave e o ID do paciente. 
      //se o ID ja existir, ele nao adiciona novamente, mantendo a lista unica.
      const uniquePatientsMap = new Map();
      
      rawPatients.forEach(p => {
        if (p && p._id && !uniquePatientsMap.has(p._id)) {
          uniquePatientsMap.set(p._id, p);
        }
      });

      //transformamos o Map de volta para um Array
      const finalPatients = Array.from(uniquePatientsMap.values());
      
      setPatients(finalPatients); 
      
      const docsData = docsRes.data.docs || docsRes.data;
      setDocuments(Array.isArray(docsData) ? docsData : []);
    } catch (err) {
      console.error("erro ao carregar dados:", err);
    }
  }, []);

  useEffect(() => {
    //eslint-disable-next-line react-hooks/set-state-in-effect
    fetchInitialData();
  }, [fetchInitialData]);

  //envia o novo documento e atualiza a lista local
  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedPatient) {
      setFlashMessage("Selecione um paciente", "error");
      return;
    }

    if (!title.trim() || !content.trim()) {
      setFlashMessage("O título e o conteúdo do documento são obrigatórios.", "error");
      return;
    }

    const docData = { title, content, type, patientId: selectedPatient };

    try {
      const response = await api.post('/documents/create', docData);
      setFlashMessage(response.data.message, 'success');
      
      //limpa o formulario apos sucesso
      setTitle('');
      setContent('');
      
      //recarrega os dados para refletir as mudancas no dashboard e lista de documentos
      fetchInitialData();
      
    } catch (err: unknown) {
      const error = err as AxiosErrorResponse;
      const msg = error.response?.data?.message || "Erro ao emitir documento";
      setFlashMessage(msg, 'error');
    }
  };

  //baixa o arquivo pdf atraves da rota de download
  const handleDownload = async (docId: string, docTitle: string) => {
    try {
      const response = await api.get(`/documents/download/${docId}`, {
        responseType: 'blob', 
      });

      downloadBlobFile(response, docTitle);
    } catch {
      setFlashMessage("Erro ao baixar o arquivo PDF", "error");
    }
  };

  return (
    <section className="py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <Link to="/" className="text-[#095bb0] hover:text-[#063f7a] font-medium mb-6 flex items-center gap-2">
          &larr; Voltar para a Home
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-8 font-medium">Emissão de Documentos</h1>

        {/*formulario de emissao*/}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm mb-10">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Novo Documento</h2>
          <form onSubmit={handleCreateDocument} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Paciente</label>
                <select 
                  value={selectedPatient} 
                  onChange={(e) => setSelectedPatient(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione o paciente...</option>
                  {patients.map(p => (
                    <option key={p._id} value={p._id}>
                      {p.name} {p.type ? `(${p.type})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Tipo de Documento</label>
                <select 
                  value={type} 
                  onChange={(e) => setType(e.target.value as 'Prescription' | 'Certificate')}
                  className="w-full p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Prescription">Receita Médica</option>
                  <option value="Certificate">Atestado</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Título / Assunto</label>
              <input 
                type="text" 
                placeholder="Digite o título do documento..." 
                value={title}
                onChange={(e) => setTitle(sanitizeMedicalText(e.target.value, 100))}
                maxLength={100}
                required
                className="w-full p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Conteúdo do Documento</label>
              <textarea 
                rows={5}
                value={content}
                onChange={(e) => setContent(sanitizeMedicalText(e.target.value, 2000))}
                maxLength={2000}
                placeholder="Digite aqui os detalhes do atestado..."
                required
                className="w-full p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white p-3 rounded-lg font-bold hover:bg-blue-700 transition-all active:scale-[0.98]">
              Emitir Documento e Salvar
            </button>
          </form>
        </div>

        {/*tabela de historico*/}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-800">Meus Documentos Emitidos</h2>
          </div>
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-6 py-4 font-medium">Data</th>
                <th className="px-6 py-4 font-medium">Paciente</th>
                <th className="px-6 py-4 font-medium">Tipo</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 text-center font-medium">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {documents.map((doc) => (
                <tr key={doc._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm">{new Date(doc.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{doc.patient?.name || 'Paciente removido'}</td>
                  <td className="px-6 py-4 text-sm">
                    {doc.type === 'Prescription' ? 'Receita' : 'Atestado'}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium">
                    {doc.status === 'Approved' ? <span className="text-green-600">Aprovado</span> : doc.status === 'Rejected' ? <span className="text-red-600">Negado</span> : <span className="text-yellow-600">Pendente</span>}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {doc.status === 'Approved' ? (
                      <button 
                        onClick={() => handleDownload(doc._id, doc.title)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-bold transition-colors"
                      >
                        Baixar PDF
                      </button>
                    ) : (
                      <span className="text-gray-400 text-sm font-medium italic">Indisponível</span>
                    )}
                  </td>
                </tr>
              ))}
              {documents.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-gray-400">Nenhum documento emitido até o momento.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default DoctorDocuments;