import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Link } from 'react-router-dom';
import useFlashMessage from '../../hooks/useFlashMessage';

interface Doctor {
  _id: string;
  name: string;
  crm: string;
  phone: string;
  specialties: string[];
  status: boolean;
}

function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const { setFlashMessage } = useFlashMessage();

  useEffect(() => {
    async function fetchDoctors() {
      try {
        const response = await api.get('/secretary/doctors'); 
        setDoctors(response.data.doctors);
      } catch (error) {
        console.log(error); 
        setFlashMessage('Erro ao carregar médicos.', 'error');
      }
    }

    fetchDoctors();
  }, [setFlashMessage]); 

  //funcao para alterar status
  async function toggleStatus(id: string, currentStatus: boolean) {
    try {
      const newStatus = !currentStatus;
      
      await api.patch(`/secretary/doctor-status/${id}`, {
        status: newStatus
      });

      setFlashMessage(`Médico ${newStatus ? 'ativado' : 'inativado'} com sucesso!`, 'success');
      
      setDoctors(doctors.map(doc => 
        doc._id === id ? { ...doc, status: newStatus } : doc
      ));

    } catch (error) {
      console.log(error);
      setFlashMessage('Erro ao atualizar status.', 'error');
    }
  }

  return (
    <section className="py-10 animate-fade-in-down flex justify-center bg-gray-50 min-h-screen">
      <div className="w-full max-w-6xl px-4">
        
       
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Corpo Clínico</h1>
          <p className="text-gray-500 mt-1">Gerencie os especialistas do hospital</p>
        </div>

      
        <div className="flex justify-end items-center gap-4 mb-6">
            
           
            <Link 
              to="/" 
              className="text-gray-600 hover:text-blue-700 font-medium transition-colors px-4 py-2"
            >
              &larr; Voltar para o Painel
            </Link>
            
         
            <Link 
              to="/medicos/novo"
              className="bg-blue-600 hover:bg-[oklch(28.2%_0.091_267.935)] text-white font-bold py-3 px-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-2"
            >
              <span>+</span> Novo Médico
            </Link>
        </div>

        
        <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
          {doctors.length > 0 ? (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Médico</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CRM</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Especialidade</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {doctors.map((doctor) => (
                  <tr key={doctor._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                          {doctor.name.charAt(0)}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{doctor.name}</div>
                          <div className="text-sm text-gray-500">{doctor.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                        {doctor.crm}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {doctor.specialties.length > 0 ? doctor.specialties.join(', ') : 'Clínico Geral'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        doctor.status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {doctor.status ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button 
                        onClick={() => toggleStatus(doctor._id, doctor.status)}
                        className={`font-semibold hover:underline cursor-pointer transition-colors ${
                          doctor.status ? 'text-red-500 hover:text-red-700' : 'text-green-600 hover:text-green-800'
                        }`}
                      >
                        {doctor.status ? 'Inativar' : 'Ativar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-16">
              <h3 className="text-lg font-medium text-gray-900">Nenhum médico encontrado</h3>
              <p className="mt-1 text-gray-500 mb-6">Comece cadastrando o primeiro especialista.</p>
              
              <Link 
                to="/medicos/novo"
                className="bg-blue-600 hover:bg-[oklch(28.2%_0.091_267.935)] text-white font-bold py-3 px-6 rounded-lg transition-all duration-300"
              >
                Cadastrar Médico
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Doctors;