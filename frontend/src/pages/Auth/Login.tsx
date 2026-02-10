import { useState } from 'react';
import Input from '../../components/form/Input'; 

function Login() {
  const [user, setUser] = useState({});

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setUser({ ...user, [e.target.name]: e.target.value });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    console.log("Enviando login:", user);
  }

  return (
    <section className="flex flex-col items-center justify-center py-10">
      
      <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-lg border border-gray-200">
        
        <h1 className="text-2xl font-bold text-center text-[oklch(37%_0.013_285.805)] mb-8">
          Hospital Sys
        </h1>

        <form onSubmit={handleSubmit}>
          {/* Usando o Componente Input Reutilizável */}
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

          <button
            type="submit"
            className="w-full mt-4 bg-[oklch(28.2%_0.091_267.935)] text-white font-bold py-3 rounded-lg hover:bg-blue-950 transition-colors shadow-md text-lg"
          >
            Entrar
          </button>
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