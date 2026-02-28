import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../../utils/api';
import Input from '../../../components/form/Input';
import useFlashMessage from '../../../hooks/useFlashMessage';
import SubmitButton from '../../../components/form/SubmitButton';

import { AxiosError } from 'axios';
import { formatCPF, formatRoomNumber, sanitizeSearchInput } from '../../../utils/formatters'

interface Patient {
  _id: string;
  name: string;
  cpf: string;
  birthDate: string;
  isHospitalized?: boolean;
  roomNumber?: string;
}

interface Doctor {
  _id: string;
  name: string;
}

function Patients() {

  const { setFlashMessage } = useFlashMessage();

  const [searchParams, setSearchParams] = useSearchParams();
  const termoUrl = searchParams.get('busca') || '';
  const [busca, setBusca] = useState(termoUrl);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [patientToAdmit, setPatientToAdmit] = useState<string | null>(null);
  const [patientToDischarge, setPatientToDischarge] = useState<string | null>(null);
  const [roomInput, setRoomInput] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [patientToDelete, setPatientToDelete] = useState<string | null>(null);

  const handleDeletePatient = async (patientId: string) => {
    try {
      await api.delete(`/secretary/patients/${patientId}`);
      
      setFlashMessage("Paciente excluído com sucesso!", "success");
      setPatientToDelete(null);
      setPatients(patients.filter(p => p._id !== patientId));
      
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      const msg = err.response?.data?.message || "Ocorreu um erro ao excluir o paciente.";
      console.error("Erro ao excluir paciente:", err);
      setFlashMessage(msg, "error");
      setPatientToDelete(null);
    }
  };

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

  useEffect(() => {
  const fetchDoctors = async () => {
    try {
      const response = await api.get('/secretary/doctors');
      setDoctors(response.data.doctors || []);
    } catch (err) {
      console.error("Erro ao buscar médicos:", err);
    }
  };
  fetchDoctors();
}, []);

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
          roomNumber: roomInput,
          doctorId: selectedDoctor
      });
      
      setPatientToAdmit(null);
      setRoomInput('');
      setRefreshTrigger(prev => prev + 1);
      setFlashMessage(`Paciente ${patient.name} internado com sucesso!`, "success");
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      const msg = err.response?.data?.message || "Ocorreu um erro ao internar o paciente.";
      console.error("Erro ao internar paciente:", err);
      setFlashMessage(msg, "error");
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
    setSelectedDoctor('');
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
              maxLength={125}
              handleOnChange={(e) => setBusca(sanitizeSearchInput(e.target.value))}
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
                  <td className="py-4 px-6">
                    {patientToDelete === patient._id ? (
                      <div className="flex flex-col">
                        <span className="text-gray-800 font-medium">{patient.name}</span>
                        <div className="mt-1.5 inline-flex items-center bg-white border border-gray-200 shadow-sm px-2 py-1 rounded-md w-max">
                          <span className="text-xs text-gray-600 font-medium mr-2 pl-1">Deseja mesmo excluir?</span>
                          <div className="flex items-center gap-1">
                            <button 
                              onClick={() => handleDeletePatient(patient._id)}
                              className="text-xs text-gray-500 hover:text-red-600 hover:bg-red-50 px-2 py-1 rounded transition-colors font-bold"
                            >
                              Sim
                            </button>
                            <button 
                              onClick={() => setPatientToDelete(null)}
                              className="text-xs text-gray-500 hover:text-red-600 hover:bg-red-50 px-2 py-1 rounded transition-colors font-bold"
                            >
                              Não
                            </button>
                          </div>
                        </div>

                      </div>
                    ) : (
                      <div className="flex flex-col">
                        <span className="text-gray-800 font-medium">{patient.name}</span>
                        <div className="flex items-center gap-3 mt-1">
                          <Link 
                            to={`/secretario/paciente/editar/${patient._id}`}
                            className="text-xs text-[#095bb0] hover:text-[#063f7a] font-semibold transition-colors"
                          >
                            Editar dados
                          </Link>
                          
                          <span className="text-gray-300 text-xs">|</span>
                          
                          <button 
                            onClick={() => setPatientToDelete(patient._id)}
                            className="text-xs text-gray-400 hover:text-red-600 font-semibold transition-colors"
                          >
                            Excluir
                          </button>
                        </div>
                      </div>
                    )}
                  </td>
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
                      <div className="flex flex-col gap-2 p-2 bg-blue-50 rounded-lg border border-blue-100 min-w-[220px]">
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            value={roomInput}
                            onChange={(e) => setRoomInput(formatRoomNumber(e.target.value))}
                            placeholder="Quarto" 
                            maxLength={5}
                            className="border border-blue-200 rounded px-2 py-1 text-sm w-20 focus:outline-none uppercase text-center"
                            autoFocus
                          />
                          <select 
                            value={selectedDoctor}
                            onChange={(e) => setSelectedDoctor(e.target.value)}
                            className="border border-blue-200 rounded px-2 py-1 text-sm flex-1 focus:outline-none bg-white"
                          >
                            <option value="">Médico Responsável</option>
                            {doctors.map(doc => (
                              <option key={doc._id} value={doc._id}>Dr(a). {doc.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleConfirmAdmission(patient)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs font-bold transition-colors"
                          >
                            OK
                          </button>
                          <button 
                            onClick={cancelAdmission}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1 rounded text-xs font-bold transition-colors"
                          >
                            Cancelar
                          </button>
                        </div>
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