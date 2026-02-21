import { useState, type SyntheticEvent } from 'react';
import api from '../../utils/api';
import useFlashMessage from '../../hooks/useFlashMessage';
import { Link } from 'react-router-dom';
import { AxiosError } from 'axios';

import Input from '../../components/form/Input';
import SubmitButton from '../../components/form/SubmitButton';

//resposta do estado de visita
interface CheckResult {
  status: 'ALLOWED' | 'DENIED' | 'OUT';
  message: string;
  patientName?: string;
}

function Visits() {
  //estado de busca do paciente
  const [patientCpf, setPatientCpf] = useState('');
  const [checkResult, setCheckResult] = useState<CheckResult | null>(null);

  //estado da visita
  const [visitor, setVisitor] = useState({
    visitorName: '',
    visitorDocument: ''
  });

  const { setFlashMessage } = useFlashMessage();

  //checa status do paciente
  async function handleCheckStatus(e: SyntheticEvent) {
    e.preventDefault();
    if (!patientCpf) {
      setFlashMessage('Por favor, insira o CPF do paciente.', 'error');
      return;
    }

    try {
      const response = await api.get(`/secretary/visit-status/${patientCpf}`);
      setCheckResult(response.data);
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      const msg = err.response?.data?.message || 'Erro ao consultar paciente.';
      setFlashMessage(msg, 'error');
      setCheckResult(null);
    }
  }

  //registra nova visita
  async function handleRegisterVisit(e: SyntheticEvent) {
    e.preventDefault();

    try {
      await api.post('/secretary/register-visit', {
        patientCpf: patientCpf,
        visitorName: visitor.visitorName,
        visitorDocument: visitor.visitorDocument
      });

      setFlashMessage('Visita registrada com sucesso!', 'success');
      
      setCheckResult(null);
      setPatientCpf('');
      setVisitor({ visitorName: '', visitorDocument: '' });

    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      const msg = err.response?.data?.message || 'Erro ao registrar visita.';
      setFlashMessage(msg, 'error');
    }
  }

  //registra a saída da visita atual (Checkout)
  async function handleCheckoutVisit() {
    try {
      await api.patch(`/secretary/checkout-visit/${patientCpf}`);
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

  // Identifica se a negação é especificamente porque o quarto está ocupado
  const hasActiveVisitor = checkResult?.status === 'DENIED' && checkResult.message.includes('já possui um visitante');

  return (
    <section className="py-10 animate-fade-in-down flex justify-center bg-gray-50 min-h-screen">
      <div className="w-full max-w-4xl px-4">
        
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Controle de Visitas</h1>
            <p className="text-gray-500 mt-1">Consulte permissões e registre a entrada/saída de visitantes</p>
          </div>
          <Link to="/" className="text-gray-600 hover:text-blue-700 font-medium transition-colors">
            &larr; Voltar ao Painel
          </Link>
        </div>

        {!checkResult && (
          <div className="bg-white rounded-xl shadow-md p-8 border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-700 mb-6">Consultar Paciente</h2>
            <form onSubmit={handleCheckStatus} className="flex gap-4 items-end">
              <div className="flex-1">
                <Input
                  text="CPF do Paciente"
                  type="text"
                  name="patientCpf"
                  placeholder="Digite o CPF (ex: 000.000.000-00)"
                  value={patientCpf}
                  handleOnChange={(e) => setPatientCpf(e.target.value)}
                />
              </div>
              <div className="pb-4">
                <button 
                  type="submit"
                  className="bg-blue-600 hover:bg-[oklch(28.2%_0.091_267.935)] text-white font-bold py-3 px-8 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
                >
                  Verificar Status
                </button>
              </div>
            </form>
          </div>
        )}

        {checkResult && (
          <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
            
            <div className={`p-6 border-b ${
              checkResult.status === 'ALLOWED' ? 'bg-green-50 border-green-100' : 
              hasActiveVisitor ? 'bg-orange-50 border-orange-100' :
              checkResult.status === 'DENIED' ? 'bg-red-50 border-red-100' : 'bg-gray-50 border-gray-200'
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
                  className="text-sm text-gray-500 hover:text-gray-800 underline"
                >
                  Nova Consulta
                </button>
              </div>
            </div>

            {checkResult.status === 'ALLOWED' && (
              <div className="p-8">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">Registrar Visitante</h3>
                <form onSubmit={handleRegisterVisit}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                    <div className="col-span-2">
                      <Input
                        text="Nome do Visitante"
                        type="text"
                        name="visitorName"
                        placeholder="Nome completo"
                        value={visitor.visitorName}
                        handleOnChange={(e) => setVisitor({ ...visitor, visitorName: e.target.value })}
                      />
                    </div>
                    <div className="col-span-2">
                      <Input
                        text="Documento (CPF ou RG)"
                        type="text"
                        name="visitorDocument"
                        placeholder="Número do documento"
                        value={visitor.visitorDocument}
                        handleOnChange={(e) => setVisitor({ ...visitor, visitorDocument: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="pt-4">
                    <SubmitButton text="Confirmar Entrada" />
                  </div>
                </form>
              </div>
            )}

            {hasActiveVisitor && (
              <div className="p-8 text-center bg-gray-50">
                <p className="text-gray-600 mb-6">O visitante atual precisa liberar o quarto antes que uma nova visita seja permitida.</p>
                <button 
                  onClick={handleCheckoutVisit}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
                >
                  Registrar Saída do Visitante
                </button>
              </div>
            )}

          </div>
        )}

      </div>
    </section>
  );
}

export default Visits;