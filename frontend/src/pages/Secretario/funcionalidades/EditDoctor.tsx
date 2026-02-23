import { useState, useEffect, type ChangeEvent, type SyntheticEvent } from 'react';
import api from '../../../utils/api';
import useFlashMessage from '../../../hooks/useFlashMessage';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { AxiosError } from 'axios';

import Input from '../../../components/form/Input';
import SubmitButton from '../../../components/form/SubmitButton';

import { sanitizeSearchInput, formatPhone, formatCRM, formatCPF } from '../../../utils/formatters';

function EditDoctor() {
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

  const [originalUser, setOriginalUser] = useState<typeof user | null>(null);
  const { id } = useParams();
  const { setFlashMessage } = useFlashMessage();
  const navigate = useNavigate();

 useEffect(() => {
    async function fetchUser() {
      try {
        const response = await api.get(`/secretary/users/${id}`);
        const data = response.data.user;

        const initialData = {
          name: data.name || '',
          email: data.email || '',
          phone: formatPhone(data.phone || ''),
          cpf: formatCPF(data.cpf || ''),
          crm: formatCRM(data.crm || ''),
          specialties: data.specialties ? data.specialties.join(', ') : '',
          password: '',
          confirmpassword: '',
        };

        setUser(initialData);
        setOriginalUser(initialData);

      } catch (error) {
        console.error("Erro ao buscar médico:", error);
        setFlashMessage("Erro ao carregar os dados do médico.", "error");
        navigate('/secretario/medicos');
      }
    }
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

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

    if (JSON.stringify(user) === JSON.stringify(originalUser)) {
      setFlashMessage("Nenhuma modificação foi feita.", "error"); 
      return; 
    }

    if (!user.name || !user.cpf || !user.crm || !user.phone || !user.email || !user.specialties) {
      setFlashMessage("Por favor, preencha todos os campos obrigatórios antes de salvar.", "error");
      return;
    }

    if (user.password && user.password !== user.confirmpassword) {
      setFlashMessage("As senhas não coincidem!", "error");
      return;
    }

    const specialtiesArray = user.specialties
      ? user.specialties.split(',').map((s) => s.trim()).filter((s) => s !== '')
      : [];

    const userData = {
      ...user,
      specialties: specialtiesArray,
      role: 'Doctor', 
    };

    try {
      await api.patch(`/secretary/edit-user/${id}`, userData);
      setFlashMessage('Médico atualizado com sucesso!', 'success');
      navigate('/secretario/medicos'); 
    } catch (error) {
      const err = error as AxiosError<{ message: string; errors?: string[] }>;
      const msg = err.response?.data?.errors?.[0] || err.response?.data?.message || 'Erro ao atualizar médico.';
      setFlashMessage(msg, 'error');
    }
  }

  return (
    <section className="py-10 flex justify-center bg-gray-50 min-h-screen animate-fade-in-down">
      <div className="w-full max-w-4xl px-4">
        
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Editar Médico</h1>
          </div>
          <Link to="/secretario/medicos" className="text-[#095bb0] hover:text-[#063f7a] font-medium transition-colors px-4 py-2">
            &larr; Voltar para a Lista
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-md p-8 border border-gray-100">
          <form onSubmit={handleSubmit}>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
              
              <div className="col-span-2">
                <Input
                  text="Nome Completo"
                  type="text"
                  name="name"
                  placeholder="Dr. Nome Completo..."
                  handleOnChange={handleChange}
                  value={user.name}
                  maxLength={125}
                />
              </div>

              <div>
                <Input
                  text="CPF"
                  type="text"
                  name="cpf"
                  placeholder="000.000.000-00"
                  handleOnChange={handleChange}
                  value={user.cpf}
                  maxLength={14}
                />
              </div>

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

              <div>
                <Input
                  text="Telefone Celular"
                  type="text"
                  name="phone"
                  placeholder="(00) 90000-0000"
                  handleOnChange={handleChange}
                  value={user.phone}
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

              <div className="col-span-2 mt-4 mb-2">
                <hr className="border-gray-100 mb-4" />
                <h3 className="text-lg font-semibold text-gray-700">Acesso ao Sistema</h3>
              </div>

              <div className="col-span-2">
                <Input
                  text="E-mail de Acesso"
                  type="email"
                  name="email"
                  placeholder="medico@hospital.com"
                  handleOnChange={handleChange}
                  value={user.email}
                  maxLength={100}
                />
              </div>

              <div>
                <Input
                  text="Nova Senha (Opcional)"
                  type="password"
                  name="password"
                  placeholder="Mínimo 6 caracteres"
                  handleOnChange={handleChange}
                  value={user.password}
                  maxLength={50}
                />
              </div>
              <div>
                <Input
                  text="Confirmar Nova Senha"
                  type="password"
                  name="confirmpassword"
                  placeholder="Repita a senha"
                  handleOnChange={handleChange}
                  value={user.confirmpassword}
                  maxLength={50}
                />
              </div>

            </div>

            <div className="pt-6">
              <SubmitButton text="Salvar Alterações" />
            </div>

          </form>
        </div>
      </div>
    </section>
  );
}

export default EditDoctor;