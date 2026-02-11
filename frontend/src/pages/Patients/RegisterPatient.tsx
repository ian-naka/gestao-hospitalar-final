import { useState, type ChangeEvent, type SyntheticEvent } from 'react';
import api from '../../utils/api';
import useFlashMessage from '../../hooks/useFlashMessage';
import { useNavigate, Link } from 'react-router-dom';
import { AxiosError } from 'axios';

import Input from '../../components/form/Input';
import SubmitButton from '../../components/form/SubmitButton';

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
    setUser({ ...user, [e.target.name]: e.target.value });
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
      const err = error as AxiosError<{ message: string }>;
      const msg = err.response?.data?.message || 'Erro ao cadastrar paciente.';
      setFlashMessage(msg, 'error');
    }
  }

  return (
    <section className="py-10 flex justify-center bg-gray-50 min-h-screen">
      <div className="w-full max-w-4xl px-4">
        
        {/* Cabeçalho */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Novo Paciente</h1>
          <Link to="/" className="text-gray-600 hover:text-blue-700 font-medium transition-colors px-4 py-2">
            &larr; Voltar para o Painel
          </Link>
        </div>

        {/* Formulário */}
        <div className="bg-white rounded-xl shadow-md p-8 border border-gray-100">
          <form onSubmit={handleSubmit}>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
              
              <div className="col-span-2">
                <Input
                  text="Nome Completo"
                  type="text"
                  name="name"
                  placeholder="Digite o nome do paciente"
                  handleOnChange={handleChange}
                />
              </div>

              <div>
                <Input
                  text="CPF"
                  type="text"
                  name="cpf"
                  placeholder="000.000.000-00"
                  handleOnChange={handleChange}
                />
              </div>

              <div>
                <Input
                  text="Telefone"
                  type="text"
                  name="phone"
                  placeholder="(00) 00000-0000"
                  handleOnChange={handleChange}
                />
              </div>

              <div className="col-span-2 md:col-span-1">
                <Input
                  text="E-mail"
                  type="email"
                  name="email"
                  placeholder="paciente@email.com"
                  handleOnChange={handleChange}
                />
              </div>

              <div className="col-span-2 md:col-span-1">
                <Input
                  text="Convênio Médico (Opcional)"
                  type="text"
                  name="medicalInsurance"
                  placeholder="Ex: Unimed, Bradesco..."
                  handleOnChange={handleChange}
                />
              </div>

            </div>

            <hr className="my-6 border-gray-100" />
            
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Acesso ao Sistema</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
              
              <div>
                <Input
                  text="Senha Inicial"
                  type="password"
                  name="password"
                  placeholder="Mínimo 6 caracteres"
                  handleOnChange={handleChange}
                />
              </div>

              <div>
                <Input
                  text="Confirmar Senha"
                  type="password"
                  name="confirmpassword"
                  placeholder="Repita a senha"
                  handleOnChange={handleChange}
                />
              </div>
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