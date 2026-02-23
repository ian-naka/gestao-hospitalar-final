import { useState, useEffect, type SyntheticEvent } from 'react';
import api from '../../../utils/api';
import useFlashMessage from '../../../hooks/useFlashMessage';
import { Link } from 'react-router-dom';
import { AxiosError } from 'axios';

import Input from '../../../components/form/Input';
import SubmitButton from '../../../components/form/SubmitButton';

import { formatCPF, sanitizeSearchInput } from '../../../utils/formatters';

interface CheckResult {
  status: 'ALLOWED' | 'DENIED' | 'OUT';
  message: string;
  patientName?: string;
}

interface Patient {
  _id: string;
  name: string;
  cpf: string;
}

function Visits() {
  const { setFlashMessage } = useFlashMessage();

  //estados da tabela
  const [patients, setPatients] = useState<Patient[]>([]);

  //estados do formulário de visita
  const [patientCpf, setPatientCpf] = useState('');
  const [checkResult, setCheckResult] = useState<CheckResult | null>(null);
  const [visitor, setVisitor] = useState({
    visitorName: '',
    visitorDocument: ''
  });

  //trazer todos os pacientes
  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await api.get('/secretary/all-patients');
        setPatients(response.data.patients || []);
      } catch (err) {
        console.error("Erro ao carregar lista de pacientes:", err);
      }
    };
    fetchPatients();
  }, []);

  async function handleCheckStatus(e: SyntheticEvent) {
    e.preventDefault();
    if (!patientCpf) {
      setFlashMessage('Por favor, insira o CPF do paciente.', 'error');
      return;
    }

    try {
      const cleanCpf = patientCpf.replace(/\D/g, '');
      const response = await api.get(`/secretary/visit-status/${cleanCpf}`);
      setCheckResult(response.data);
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      const msg = err.response?.data?.message || 'Erro ao consultar paciente.';
      setFlashMessage(msg, 'error');
      setCheckResult(null);
    }
  }

  async function handleRegisterVisit(e: SyntheticEvent) {
    e.preventDefault();

    const cleanPatientCpf = patientCpf.replace(/\D/g, '');
    const cleanVisitorCpf = visitor.visitorDocument.replace(/\D/g, '');

    if (cleanPatientCpf === cleanVisitorCpf) {
      setFlashMessage('CPF do visitante inválido.', 'error');
      return;
    }

    try {
      await api.post('/secretary/register-visit', {
        patientCpf: cleanPatientCpf,
        visitorName: visitor.visitorName,
        visitorDocument: cleanVisitorCpf
      });

      setFlashMessage('Visita registrada com sucesso!', 'success');
      resetSearch();
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      const msg = err.response?.data?.message || 'Erro ao registrar visita.';
      setFlashMessage(msg, 'error');
    }
  }

  async function handleCheckoutVisit() {
    try {
      const cleanCpf = patientCpf.replace(/\D/g, '');
      await api.patch(`/secretary/checkout-visit/${cleanCpf}`);
      setFlashMessage('Saída do visitante registrada com sucesso!', 'success');
      resetSearch(); 
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      const msg = err.response?.data?.message || 'Erro ao registrar saída.';
      setFlashMessage(msg, 'error');
    }
  }

  function resetSearch() {
    setCheckResult(null);
    setPatientCpf('');
    setVisitor({ visitorName: '', visitorDocument: '' });
  }

  function fillCpfFromTable(cpf: string) {
    setPatientCpf(formatCPF(cpf));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const hasActiveVisitor = checkResult?.status === 'DENIED' && checkResult.message.includes('já possui um visitante');

  return (
    <section className="py-10 flex justify-center bg-gray-50 min-h-screen">
      <div className="w-full max-w-4xl px-4">
        
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Controle de Visitas</h1>
          <Link to="/" className="text-[#095bb0] hover:text-[#063f7a] font-medium transition-colors px-4 py-2">
            &larr; Voltar para a Home
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-md p-8 border border-gray-100 mb-10">
          {!checkResult ? (
            <>
              <h2 className="text-xl font-semibold text-gray-700 mb-6 border-b pb-2">Consultar Paciente</h2>
              <form onSubmit={handleCheckStatus} className="flex gap-4 items-end p-1">
                <div className="flex-1">
                  <Input
                    text="CPF do Paciente"
                    type="text"
                    name="patientCpf"
                    placeholder="000.000.000-00"
                    maxLength={14}
                    value={patientCpf}
                    handleOnChange={(e) => setPatientCpf(formatCPF(e.target.value))}
                  />
                </div>
                <div className="pb-4">
                  <button 
                    type="submit"
                    className="bg-[#095bb0] hover:bg-[#063f7a] text-white font-semibold text-sm py-2 px-6 rounded-lg transition-colors shadow-sm h-[42px]"
                  >
                    Verificar Status
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="overflow-hidden">
              <div className={`p-6 rounded-lg mb-6 border ${
                checkResult.status === 'ALLOWED' ? 'bg-green-50 border-green-200' : 
                hasActiveVisitor ? 'bg-orange-50 border-orange-200' :
                checkResult.status === 'DENIED' ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'
              }`}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className={`text-lg font-bold ${
                      checkResult.status === 'ALLOWED' ? 'text-green-800' : 
                      hasActiveVisitor ? 'text-orange-800' :
                      checkResult.status === 'DENIED' ? 'text-red-800' : 'text-gray-800'
                    }`}>
                      {checkResult.status === 'ALLOWED' ? 'Visita Liberada' : 
                       hasActiveVisitor ? 'Quarto Ocupado' :
                       checkResult.status === 'DENIED' ? 'Visita Não Autorizada' : 'Paciente Ausente'}
                    </h3>
                    {checkResult.patientName && (
                      <p className="text-gray-700 mt-2 font-medium">Paciente: <span className="font-normal">{checkResult.patientName}</span></p>
                    )}
                    <p className="text-gray-600 mt-1">{checkResult.message}</p>
                  </div>
                  
                  <button 
                    onClick={resetSearch}
                    className="text-sm font-semibold text-blue-600 hover:text-blue-800 underline transition-colors"
                  >
                    Nova Consulta
                  </button>
                </div>
              </div>

              {checkResult.status === 'ALLOWED' && (
                <div className="animate-fadeIn">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">Registrar Visitante</h3>
                    <form onSubmit={handleRegisterVisit} className="p-1"> 
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6"> 
                        <div className="col-span-2">
                        <Input
                          text="Nome do Visitante"
                          type="text"
                          name="visitorName"
                          placeholder="Nome completo"
                          value={visitor.visitorName}
                          handleOnChange={(e) => setVisitor({ ...visitor, visitorName: sanitizeSearchInput(e.target.value) })}
                        />
                      </div>
                      <div className="col-span-2">
                        <Input
                          text="Documento (CPF)"
                          type="text"
                          name="visitorDocument"
                          placeholder="000.000.000-00"
                          maxLength={14}
                          value={visitor.visitorDocument}
                          handleOnChange={(e) => setVisitor({ ...visitor, visitorDocument: formatCPF(e.target.value) })}
                        />
                      </div>
                    </div>
                    <div className="pt-6">
                      <SubmitButton text="Confirmar Entrada" />
                    </div>
                  </form>
                </div>
              )}

              {hasActiveVisitor && (
                <div className="pt-4 text-center">
                  <p className="text-gray-600 mb-6">O visitante atual precisa liberar o quarto antes que uma nova visita seja permitida.</p>
                  <button 
                    onClick={handleCheckoutVisit}
                    className="bg-red-700 hover:bg-red-900 text-white font-bold py-3 px-8 rounded-lg shadow-md transition-all duration-300"
                  >
                    Registrar Saída do Visitante
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <h3 className="text-lg font-semibold text-gray-700 mb-4 px-2">Lista de Pacientes</h3>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="py-4 px-6 font-semibold text-gray-700">Nome</th>
                <th className="py-4 px-6 font-semibold text-gray-700">CPF</th>
                <th className="py-4 px-6 font-semibold text-gray-700"></th>
              </tr>
            </thead>
            <tbody>
              {patients.length > 0 ? (
                patients.map((patient) => (
                  <tr key={patient._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6 text-gray-800 font-medium">{patient.name}</td>
                    <td className="py-4 px-6 text-gray-500">{formatCPF(patient.cpf)}</td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => fillCpfFromTable(patient.cpf)}
                        className="text-sm font-semibold text-[#095bb0] hover:text-[#063f7a] transition-colors"
                      >
                        Usar CPF &rarr;
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-gray-500">
                    Nenhum paciente encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </section>
  );
}

export default Visits;