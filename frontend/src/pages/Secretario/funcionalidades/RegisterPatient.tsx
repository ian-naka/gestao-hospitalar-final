import { useState, type ChangeEvent, type SyntheticEvent } from 'react';
import api from '../../../utils/api';
import useFlashMessage from '../../../hooks/useFlashMessage';
import { useNavigate, Link } from 'react-router-dom';
import { AxiosError } from 'axios';

import Input from '../../../components/form/Input';
import RegisterFormTemplate from '../../../components/form/RegisterFormTemplate';
import SubmitButton from '../../../components/form/SubmitButton';

import { formatCPF, sanitizeSearchInput, formatPhone } from '../../../utils/formatters';

function RegisterPatient() {
  const [user, setUser] = useState({
    name: '',
    email: '',
    phone: '',
    cpf: '',
    medicalInsurance: '',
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

    setUser({ ...user, [name]: value });
  }

  async function handleSubmit(e: SyntheticEvent) {
    e.preventDefault();

    const userData = {
      ...user,
      role: 'Patient',
    };

    try {
      await api.post('/secretary/create-user', userData);

      setFlashMessage('Paciente cadastrado com sucesso!', 'success');
      navigate('/');
    } catch (error) {
      const err = error as AxiosError<{ message: string; errors?: string[] }>;
      const msg = err.response?.data?.errors?.[0] || err.response?.data?.message || 'Erro ao cadastrar paciente.';
      setFlashMessage(msg, 'error');
    }
  }

  return (
    <section className="py-10 flex justify-center bg-gray-50 min-h-screen animate-fade-in-down">
      <div className="w-full max-w-4xl px-4">

        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Novo Paciente</h1>
          <Link to="/" className="text-[#095bb0] hover:text-[#063f7a] font-medium transition-colors px-4 py-2">
            &larr; Voltar para a Home
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-md p-8 border border-gray-100">
          <form onSubmit={handleSubmit}>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">

              <RegisterFormTemplate user={user} handleChange={handleChange}>
                <div className="col-span-2 md:col-span-1">
                  <Input
                    text="Convênio Médico (Opcional) "
                    type="text"
                    name="medicalInsurance"
                    placeholder="Digite o Convênio"
                    handleOnChange={handleChange}
                    value={user.medicalInsurance}
                    maxLength={50}
                  />
                </div>
              </RegisterFormTemplate>
            </div>

            <div className="pt-4">
              <SubmitButton text="Cadastrar Paciente" />
            </div>

          </form>
        </div>
      </div>
    </section>
  );
}

export default RegisterPatient;