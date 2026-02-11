import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { Context } from '../../context/UserContext';

function Navbar() {
  const { authenticated, logout } = useContext(Context);

  return (
    <nav className="h-14 flex items-center justify-between bg-white px-8 shadow-md relative z-50">
      
      <div className="font-bold text-xl text-gray-800">
        <Link to="/">HospitalSys</Link>
      </div>

      <ul className="flex items-center gap-6">
        {/* Só mostra os itens SE estiver autenticado */}
        {authenticated && (
          <>
            <li>
              <Link 
                to="/" 
                className="text-gray-600 hover:text-indigo-600 font-bold transition-colors"
              >
                Home
              </Link>
            </li>
            <li>
              <button 
                onClick={logout} 
                className="text-gray-600 hover:text-indigo-600 font-bold transition-colors cursor-pointer"
              >
                Sair
              </button>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}

export default Navbar;