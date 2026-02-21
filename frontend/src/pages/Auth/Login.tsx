import { useContext, useState } from 'react';
import { Context } from '../../context/UserContext';
import Input from '../../components/form/Input'; 
import SubmitButton from '../../components/form/SubmitButton';

import logo from '../../assets/img/logoContainer.png'

function Login() {
  const [user, setUser] = useState({});
  const { login } = useContext(Context)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setUser({ ...user, [e.target.name]: e.target.value });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    console.log("Enviando login:", user);
    login(user)
  }

  return (
    <section className="flex flex-col items-center justify-center py-10">
      
      <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-lg border border-gray-200">

        <div className="flex justify-center mb-8">
          <img 
            src={logo} 
            alt="Símbolo JF Hospitalar" 
            className="h-24 w-auto object-contain scale-[2.0]"
          />
        </div>

        <form onSubmit={handleSubmit}>
          <Input
            text="E-mail"
            type="email"
            name="email"
            placeholder="Digite seu e-mail"
            handleOnChange={handleChange}
          />

          <Input
            text="Senha"
            type="password"
            name="password"
            placeholder="Digite sua senha"
            handleOnChange={handleChange}
          />

          <SubmitButton text="Entrar" />
        </form>

        <div className="mt-6 text-center border-t border-gray-100 pt-4">
            <p className="text-xs text-[oklch(37%_0.013_285.805)]">
                Problemas com acesso? <br/> Contate a secretária.
            </p>
        </div>
      </div>
    </section>
  );
}

export default Login;