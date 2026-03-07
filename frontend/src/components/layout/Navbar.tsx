import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { Context } from '../../context/UserContext';
import logo from '../../assets/img/logoContainer.png'

function Navbar() {
  const { authenticated, logout, userRole } = useContext(Context);

  const navLinkStyle = `
    relative text-[#095bb0] hover:text-[#063f7a] font-semibold text-lg px-3 py-1 rounded 
    transition-colors duration-300 cursor-pointer
    after:content-[''] after:absolute after:left-1/2 after:-translate-x-1/2 after:bottom-0 
    after:h-[2px] after:w-0 after:bg-[#063f7a] after:transition-all after:duration-300 hover:after:w-full
  `;

  return (
    <nav className="h-14 flex items-center justify-between bg-gradient-to-b from-white to-gray-100 px-8 shadow-md relative z-50">
      
      <Link to="/" className="h-14 flex items-center">
        <img src={logo} alt="Logo" className="h-[140px] w-auto object-contain translate-y-1" />
      </Link>

      <ul className="flex items-center gap-6">
        {authenticated && (
          <>
            {userRole !== 'Secretary' && (
              <li>
                <Link 
                  to={userRole === 'Doctor' ? "/medico/editar" : "/paciente/editar"} 
                  className={navLinkStyle}
                >
                  Editar Perfil
                </Link>
              </li>
            )}

            <li>
              <button onClick={logout} className={navLinkStyle}>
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