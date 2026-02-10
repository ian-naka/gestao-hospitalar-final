import { useContext, useState } from 'react';
import { Context } from '../../context/UserContext';
import Input from '../../components/form/Input'; 
import SubmitButton from '../../components/form/SubmitButton';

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
        
        <h1 className="text-2xl font-bold text-center text-[oklch(37%_0.013_285.805)] mb-8">
          Hospital Sys
        </h1>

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