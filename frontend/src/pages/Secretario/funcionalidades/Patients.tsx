import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../../utils/api';
import Input from '../../../components/form/Input';
import useFlashMessage from '../../../hooks/useFlashMessage';
import SubmitButton from '../../../components/form/SubmitButton';

interface Patient {
  _id: string;
  name: string;
  cpf: string;
  birthDate: string;
  isHospitalized?: boolean;
  roomNumber?: string;
}

function formatCPF(cpf: string) {
  if (!cpf) return '';
  const numericCpf = cpf.replace(/\D/g, '');
  return numericCpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

function formatRoomNumber(value: string) {
  const cleaned = value.toUpperCase().replace(/[^0-9A-Z]/g, '');
  const numbers = cleaned.slice(0, 3).replace(/[^0-9]/g, '');
  
  let letter = '';
  if (numbers.length === 3) {
    letter = cleaned.slice(3, 4).replace(/[^A-Z]/g, '');
  }
  
  if (letter) {
    return `${numbers}-${letter}`;
  }
  return numbers;
}

function Patients() {
  const [searchParams, setSearchParams] = useSearchParams();
  const termoUrl = searchParams.get('busca') || '';

  const [busca, setBusca] = useState(termoUrl);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const { setFlashMessage } = useFlashMessage();

  const [patientToAdmit, setPatientToAdmit] = useState<string | null>(null);
  const [patientToDischarge, setPatientToDischarge] = useState<string | null>(null);
  const [roomInput, setRoomInput] = useState('');

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await api.get(`/secretary/all-patients?busca=${termoUrl}`);
        setPatients(response.data.patients || []);
      } catch (err) {
        console.error("Erro ao buscar pacientes:", err);
        setFlashMessage("Erro ao carregar a lista de pacientes.", "error");
      }
    };

    fetchPatients();
  }, [termoUrl, refreshTrigger, setFlashMessage]); 

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (busca.trim()) {
      setSearchParams({ busca: busca.trim() });
    } else {
      setSearchParams({});
    }
  };

  const handleConfirmAdmission = async (patient: Patient) => {
    const roomRegex = /^\d{3}-[A-Z]$/;
    
    if (!roomRegex.test(roomInput)) {
      setFlashMessage("Formato de quarto inválido! Utilize 3 números e 1 letra (Ex: 105-B).", "error");
      return;
    }

    try {
      await api.patch(`/secretary/patients/${patient._id}/hospitalization`, { 
          isHospitalized: true, 
          roomNumber: roomInput 
      });
      
      setPatientToAdmit(null);
      setRoomInput('');
      setRefreshTrigger(prev => prev + 1);
      setFlashMessage(`Paciente ${patient.name} internado com sucesso!`, "success");
    } catch (err) {
      console.error("Erro ao internar paciente:", err);
      setFlashMessage("Ocorreu um erro ao internar o paciente.", "error");
    }
  };

  const handleConfirmDischarge = async (patient: Patient) => {
    try {
      await api.patch(`/secretary/patients/${patient._id}/hospitalization`, { 
          isHospitalized: false 
      });
      
      setPatientToDischarge(null);
      setRefreshTrigger(prev => prev + 1);
      setFlashMessage(`Alta concedida ao paciente ${patient.name}.`, "success");
    } catch (err) {
      console.error("Erro ao dar alta:", err);
      setFlashMessage("Ocorreu um erro ao dar alta ao paciente.", "error");
    }
  };

  const cancelAdmission = () => {
    setPatientToAdmit(null);
    setRoomInput('');
  };

  const cancelDischarge = () => {
    setPatientToDischarge(null);
  };

  return (
    <section className="py-10 max-w-6xl mx-auto px-4 relative">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Pacientes</h1>
          <p className="text-gray-500 mt-1">Busque os pacientes cadastrados e gerencie o estado de internação</p>
        </div>
        
        <Link 
          to="/" 
          className="text-[#095bb0] hover:text-[#063f7a] font-medium transition-colors px-4 py-2"
        >
          <span>&larr;</span> Voltar para a Home
        </Link>
      </div>

      <div className="mb-8 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <form onSubmit={handleSearch} className="flex gap-4 items-end">
          <div className="flex-1">
            <Input
              text="Buscar pelo nome"
              type="text"
              name="busca"
              placeholder="Digite o nome do paciente..."
              value={busca}
              handleOnChange={(e) => setBusca(e.target.value)}
            />
          </div>
          <div className="mb-5">
            <SubmitButton 
              text="Pesquisar"
              className="w-auto px-6 py-2 mt-0 text-sm h-[42px] flex items-center justify-center"
            />
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="py-4 px-6 font-semibold text-gray-700">Nome</th>
              <th className="py-4 px-6 font-semibold text-gray-700">CPF</th>
              <th className="py-4 px-6 font-semibold text-gray-700 text-center">Status de Internação</th>
            </tr>
          </thead>
          <tbody>
            {patients.length > 0 ? (
              patients.map((patient) => (
                <tr key={patient._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6 text-gray-800 font-medium">{patient.name}</td>
                  <td className="py-4 px-6 text-gray-500">{formatCPF(patient.cpf)}</td>
                  
                  <td className="py-4 px-6 text-center">
                    {patient.isHospitalized ? (
                      patientToDischarge === patient._id ? (
                        <div className="flex items-center justify-center gap-2">
                          <span className="text-xs font-semibold text-gray-600">Dar alta?</span>
                          <button 
                            onClick={() => handleConfirmDischarge(patient)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded text-xs font-bold transition-colors"
                          >
                            Sim
                          </button>
                          <button 
                            onClick={cancelDischarge}
                            className="bg-blue-100 hover:bg-blue-200 text-blue-800 px-2 py-1 rounded text-xs font-bold transition-colors"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setPatientToDischarge(patient._id);
                            setPatientToAdmit(null);
                          }}
                          className="px-3 py-1.5 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800 border border-blue-200 transition-colors hover:bg-blue-200"
                        >
                          Internado (Quarto: {patient.roomNumber})
                        </button>
                      )
                    ) : patientToAdmit === patient._id ? (
                      <div className="flex items-center justify-center gap-2">
                        <input 
                          type="text" 
                          value={roomInput}
                          onChange={(e) => setRoomInput(formatRoomNumber(e.target.value))}
                          placeholder="Ex: 105-B" 
                          maxLength={5}
                          className="border border-blue-200 rounded px-2 py-1 text-sm w-[5.5rem] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-center uppercase"
                          autoFocus
                        />
                        <button 
                          onClick={() => handleConfirmAdmission(patient)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded text-xs font-bold transition-colors"
                        >
                          OK
                        </button>
                        <button 
                          onClick={cancelAdmission}
                          className="bg-blue-100 hover:bg-blue-200 text-blue-800 px-2 py-1 rounded text-xs font-bold transition-colors"
                        >
                          X
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setPatientToAdmit(patient._id);
                          setPatientToDischarge(null);
                          setRoomInput('');
                        }}
                        className="px-3 py-1.5 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-600 border border-gray-200 transition-colors hover:bg-gray-200"
                      >
                        Dar Entrada
                      </button>
                    )}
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
    </section>
  );
}

export default Patients;