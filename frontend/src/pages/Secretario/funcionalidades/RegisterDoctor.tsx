import { useState, type ChangeEvent, type SyntheticEvent } from 'react';
import api from '../../../utils/api';
import useFlashMessage from '../../../hooks/useFlashMessage';
import { useNavigate, Link } from 'react-router-dom';
import { AxiosError } from 'axios';

import Input from '../../../components/form/Input';
import RegisterFormTemplate from '../../../components/form/RegisterFormTemplate';
import SubmitButton from '../../../components/form/SubmitButton';

import { sanitizeSearchInput, formatPhone, formatCRM, formatCPF } from '../../../utils/formatters';

function RegisterDoctor() {
  const [user, setUser] = useState({
    name: '',
    cpf: '',
    email: '',
    phone: '',
    crm: '',
    specialties: '',
    password: '',
    confirmpassword: '',
  });

  const { setFlashMessage } = useFlashMessage();
  const navigate = useNavigate();

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const name = e.target.name;
    let value = e.target.value;

    if (name === 'name') {
      value = sanitizeSearchInput(value, 125);
    }
    else if (name === 'cpf') {
      value = formatCPF(value);
    }
    else if (name === 'phone') {
      value = formatPhone(value);
    }
    else if (name === 'crm') {
      value = formatCRM(value);
    }

    setUser({ ...user, [name]: value });
  }

  async function handleSubmit(e: SyntheticEvent) {
    e.preventDefault();

    const specialtiesArray = user.specialties
      ? user.specialties.split(',').map((s) => s.trim()).filter((s) => s !== '')
      : [];

    const userData = {
      ...user,
      specialties: specialtiesArray,
      role: 'Doctor',
    };

    try {
      await api.post('/secretary/create-user', userData);

      setFlashMessage('Médico cadastrado com sucesso!', 'success');
      navigate('/');
    } catch (error) {
      const err = error as AxiosError<{ message: string; errors?: string[] }>;
      const msg = err.response?.data?.errors?.[0] || err.response?.data?.message || 'Erro ao cadastrar médico.';
      setFlashMessage(msg, 'error');
    }
  }

  return (
    <section className="py-10 flex justify-center bg-gray-50 min-h-screen animate-fade-in-down">
      <div className="w-full max-w-4xl px-4">

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Novo Médico</h1>
          </div>
          <Link to="/secretario/medicos" className="text-[#095bb0] hover:text-[#063f7a] font-medium transition-colors px-4 py-2">
            &larr; Voltar para a Lista
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-md p-8 border border-gray-100">
          <form onSubmit={handleSubmit}>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">


              <RegisterFormTemplate user={user} handleChange={handleChange}>
                <div>
                  <Input
                    text="CRM"
                    type="text"
                    name="crm"
                    placeholder="123456/SP"
                    handleOnChange={handleChange}
                    value={user.crm}
                    maxLength={15}
                  />
                </div>
                <div className="col-span-2">
                  <Input
                    text="Especialidades (Obrigatório)"
                    type="text"
                    name="specialties"
                    placeholder="Digite a área de atuação do médico"
                    handleOnChange={handleChange}
                    value={user.specialties}
                    maxLength={150}
                  />
                </div>
              </RegisterFormTemplate>

            </div>

            <div className="pt-6">
              <SubmitButton text="Cadastrar Médico" />
            </div>

          </form>
        </div>
      </div>
    </section>
  );
}

export default RegisterDoctor;