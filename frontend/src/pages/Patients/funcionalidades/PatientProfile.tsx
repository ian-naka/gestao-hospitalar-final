import { useState, useEffect, type ChangeEvent, type SyntheticEvent } from 'react';
import { AxiosError } from 'axios'; 
import { useNavigate, Link } from 'react-router-dom';
import api from '../../../utils/api';
import useFlashMessage from '../../../hooks/useFlashMessage';
import Input from '../../../components/form/Input';
import SubmitButton from '../../../components/form/SubmitButton';
import { formatPhone, formatCPF, sanitizeSearchInput } from '../../../utils/formatters';

function PatientProfile() {
  const [user, setUser] = useState({
    name: '',
    cpf: '',
    email: '',
    phone: '',
    medicalInsurance: '',
    password: '',
    confirmpassword: '',
    image: '' as string | File,
  });

  const [originalUser, setOriginalUser] = useState<typeof user | null>(null);
  const [preview, setPreview] = useState<File | null>(null);
  const { setFlashMessage } = useFlashMessage();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await api.get('/auth/checkuser');
        const data = response.data;

        const initialData = {
          name: data.name || '',
          cpf: formatCPF(data.cpf || ''),
          email: data.email || '',
          phone: formatPhone(data.phone || ''),
          medicalInsurance: data.medicalInsurance || '',
          image: data.image || '',
          password: '',
          confirmpassword: '',
        };

        setUser(initialData);
        setOriginalUser(initialData);
      } catch (error) {
        console.error(error);
        setFlashMessage("Erro ao carregar perfil", "error");
        navigate('/');
      }
    }
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPreview(file);
      setUser({ ...user, image: file });
    }
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    
    if (value === "") {
      setUser((prev) => ({ ...prev, [name]: "" }));
      return;
    }

    let finalValue = value;

    if (name === 'phone') {
      finalValue = formatPhone(value);
    } else if (name === 'medicalInsurance') {
      finalValue = sanitizeSearchInput(value, 100);
    } else if (name === 'email') {
      finalValue = value.replace(/[<>{}[\]\\^`|]/g, '').trim();
    }

    setUser((prev) => ({ ...prev, [name]: finalValue }));
  }

  async function handleSubmit(e: SyntheticEvent) {
    e.preventDefault();

    const isUnchanged = 
      user.email === originalUser?.email &&
      user.phone === originalUser?.phone &&
      user.medicalInsurance === originalUser?.medicalInsurance &&
      !user.password &&
      !preview;

    if (isUnchanged) {
      setFlashMessage("Nenhuma modificação foi feita.", "error");
      return;
    }

    if (user.password && user.password !== user.confirmpassword) {
      setFlashMessage("As senhas não coincidem!", "error");
      return;
    }

    const formData = new FormData();
    
    formData.append('email', user.email);
    formData.append('phone', user.phone);
    formData.append('medicalInsurance', user.medicalInsurance);

    if (user.password) {
      formData.append('password', user.password);
    }

    if (user.image instanceof File) {
      formData.append('image', user.image);
    }

    try {
      const response = await api.patch('/auth/edit-profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const updatedImage = response.data.user.image;

      setFlashMessage(response.data.message, 'success');

      const updatedUser = { 
        ...user, 
        image: updatedImage,
        password: '', 
        confirmpassword: '' 
      };
      setUser(updatedUser);
      setOriginalUser(updatedUser);
      setPreview(null);

    } catch (err: unknown) {
      const error = err as AxiosError<{ message: string }>;
      const msg = error.response?.data?.message || 'Erro ao atualizar perfil.';
      setFlashMessage(msg, 'error');
    }
  }

  return (
    <section className="py-10 flex justify-center bg-gray-50 min-h-screen">
      <div className="w-full max-w-2xl px-4">
        
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Meu Perfil</h1>
          <Link to="/" className="text-[#095bb0] hover:text-[#063f7a] font-medium transition-colors">
            &larr; Voltar para Home
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
          <form onSubmit={handleSubmit}>
            
            <div className="flex flex-col items-center mb-8 pb-6 border-b border-gray-100">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-[#095bb0] mb-4 bg-gray-100 shadow-md">
                {preview || (typeof user.image === 'string' && user.image) ? (
                  <img 
                    src={preview ? URL.createObjectURL(preview) : `${import.meta.env.VITE_API_URL}/uploads/users/${user.image}`} 
                    alt="Foto do Paciente" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                   <div className="flex items-center justify-center h-full text-gray-400 text-xs text-center px-2">SEM FOTO</div>
                )}
              </div>
              <label className="cursor-pointer bg-[#095bb0] text-white px-4 py-2 rounded-lg font-bold text-xs hover:bg-[#063f7a] transition-all shadow-md">
                ALTERAR FOTO
                <input type="file" name="image" className="hidden" onChange={onFileChange} accept="image/*" />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
              
              <div className="col-span-2 md:col-span-1">
                <label className="block text-sm font-bold text-gray-700 mb-1">Nome Completo</label>
                <input 
                  type="text" 
                  value={user.name} 
                  disabled 
                  className="w-full p-2.5 rounded-lg border border-gray-200 bg-gray-100 text-gray-500 cursor-not-allowed outline-none font-medium"
                />
              </div>

              <div className="col-span-2 md:col-span-1">
                <label className="block text-sm font-bold text-gray-700 mb-1">CPF</label>
                <input 
                  type="text" 
                  value={user.cpf} 
                  disabled 
                  className="w-full p-2.5 rounded-lg border border-gray-200 bg-gray-100 text-gray-500 cursor-not-allowed outline-none font-medium"
                />
              </div>

              <div className="col-span-2 mt-2 mb-2">
                <hr className="border-gray-100" />
              </div>

              <div className="col-span-2">
                <Input
                  text="E-mail"
                  type="email"
                  name="email"
                  placeholder="seu@email.com"
                  handleOnChange={handleChange}
                  value={user.email}
                />
              </div>

              <div>
                <Input
                  text="Telefone"
                  type="text"
                  name="phone"
                  placeholder="(00) 00000-0000"
                  handleOnChange={handleChange}
                  value={user.phone}
                  maxLength={15}
                />
              </div>

              <div>
                <Input
                  text="Convênio Médico (Opcional)"
                  type="text"
                  name="medicalInsurance"
                  handleOnChange={handleChange}
                  value={user.medicalInsurance}
                />
              </div>

              <div className="col-span-2 mt-4 mb-2">
                <hr className="border-gray-100 mb-4" />
                <h3 className="text-lg font-semibold text-gray-700">Alterar Senha (Opcional)</h3>
              </div>

              <div>
                <Input
                  text="Nova Senha"
                  type="password"
                  name="password"
                  placeholder="Mínimo 6 caracteres"
                  handleOnChange={handleChange}
                  value={user.password}
                />
              </div>

              <div>
                <Input
                  text="Confirmar Senha"
                  type="password"
                  name="confirmpassword"
                  placeholder="Repita a nova senha"
                  handleOnChange={handleChange}
                  value={user.confirmpassword}
                />
              </div>
            </div>

            <div className="pt-8">
              <SubmitButton text="Salvar Alterações" />
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default PatientProfile;