import { useContext } from 'react';
import { Context } from '../context/UserContext';

function Home() {
  const { authenticated, logout } = useContext(Context);

  // Se não estiver logado, nem deveria estar aqui (trataremos isso nas rotas depois)
  if (!authenticated) {
      return <div className="text-center mt-10">Carregando... ou você não está logado.</div>;
  }

  return (
    <section className="flex flex-col items-center justify-center py-10">
      <h1 className="text-3xl font-bold text-zinc-800 mb-4">Bem-vindo ao HospitalSys! 🏥</h1>
      <p className="text-gray-600 mb-8">Você está logado no sistema.</p>
      
      <button 
        onClick={logout} 
        className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded"
      >
        Sair do Sistema
      </button>
    </section>
  );
}

export default Home;