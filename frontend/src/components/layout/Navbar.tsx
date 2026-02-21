import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { Context } from '../../context/UserContext';
import logo from '../../assets/img/logoHospital.png'

function Navbar() {
  const { authenticated, logout } = useContext(Context);

  return (
    <nav className="h-14 flex items-center justify-between bg-gradient-to-b from-white to-gray-100 px-8 shadow-md relative z-50">
      
      <div className="flex items-center">
        
        <img 
          src={logo} 
          alt="Símbolo JF Hospitalar" 
          className="h-60 w-auto mt-4" 
        />
        
      </div>

      <ul className="flex items-center gap-6">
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