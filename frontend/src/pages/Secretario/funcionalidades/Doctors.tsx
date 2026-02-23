import { useState, useEffect } from 'react';
import api from '../../../utils/api';
import { Link } from 'react-router-dom';
import useFlashMessage from '../../../hooks/useFlashMessage';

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); 

  //função para alterar status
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
    <section className="py-10 flex justify-center bg-gray-50 min-h-screen animate-fade-in-down">
      <div className="w-full max-w-4xl px-4">
        
        <div className="mb-6">
          
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-800">Corpo Clínico</h1>
            
            <Link to="/" className="text-[#095bb0] hover:text-[#063f7a] font-medium transition-colors px-4 py-2">
              &larr; Voltar para a Home
            </Link>
          </div>

          <p className="text-gray-500 mt-3">Cadastre e gerencie o status dos profissionais de saúde</p>

          <div className="flex justify-end mt-4">
            <Link 
              to="/secretario/medico/novo"
              className="bg-[#095bb0] hover:bg-[#063f7a] text-white font-semibold text-sm py-2 px-6 rounded-lg transition-colors shadow-sm">
              Novo Médico
            </Link>
          </div>
          
        </div>

        <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden overflow-x-auto">
          {doctors.length > 0 ? (
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="py-4 px-6 font-semibold text-gray-700">Médico</th>
                  <th className="py-4 px-6 font-semibold text-gray-700">CRM</th>
                  <th className="py-4 px-6 font-semibold text-gray-700">Especialidade</th>
                  <th className="py-4 px-6 font-semibold text-gray-700 text-center">Status</th>
                  <th className="py-4 px-6 font-semibold text-gray-700 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((doctor) => (
                  <tr key={doctor._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold border border-blue-100">
                          {doctor.name.charAt(0)}
                        </div>
                        <div className="ml-4 flex flex-col">
                          <div className="text-sm font-medium text-gray-800">{doctor.name}</div>
                          <div className="text-sm text-gray-500">{doctor.phone}</div>
                          <Link 
                            to={`/secretario/medico/editar/${doctor._id}`}
                            className="text-xs text-[#095bb0] hover:text-[#063f7a] font-semibold mt-1 w-fit"
                          >
                            Editar dados
                          </Link>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-500 font-medium">
                      {doctor.crm}
                    </td>
                    <td className="py-4 px-6 text-gray-500">
                      {doctor.specialties.length > 0 ? doctor.specialties.join(', ') : 'Clínico Geral'}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className={`px-3 py-1.5 inline-flex text-xs leading-5 font-semibold rounded-full border ${
                        doctor.status 
                          ? 'bg-green-50 text-green-700 border-green-200' 
                          : 'bg-gray-100 text-gray-600 border-gray-200'
                      }`}>
                        {doctor.status ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button 
                        onClick={() => toggleStatus(doctor._id, doctor.status)}
                        className={`text-sm font-semibold transition-colors underline ${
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
              <h3 className="text-lg font-medium text-gray-800">Nenhum médico encontrado</h3>
              <p className="mt-1 text-gray-500 mb-6">Comece cadastrando o primeiro especialista.</p>
              
              <Link 
                to="/secretario/medico/novo"
                className="bg-[#095bb0] hover:bg-[#063f7a] text-white font-bold py-2 px-6 rounded-lg transition-colors inline-block"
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