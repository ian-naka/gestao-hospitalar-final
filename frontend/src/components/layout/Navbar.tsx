import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { Context } from '../../context/UserContext';
import logo from '../../assets/img/logoContainer.png'

function Navbar() {
  const { authenticated, logout } = useContext(Context);

  return (
    <nav className="h-14 flex items-center justify-between bg-gradient-to-b from-white to-gray-100 px-8 shadow-md relative z-50">
      
      <Link to="/" className="h-14 flex items-center overflow-hidden">
        <img 
          src={logo} 
          alt="Símbolo JF Hospitalar" 
          className="h-[140px] w-auto object-contain translate-y-1 pointer-events-none"
        />
      </Link>

      <ul className="flex items-center gap-6">
        {authenticated && (
          <li>
            <button 
                onClick={logout} 
                className="
                  relative
                  text-[#095bb0] 
                  hover:text-[#063f7a] 
                  font-semibold
                  text-lg
                  px-3
                  py-1
                  rounded
                  transition-colors 
                  duration-300 
                  cursor-pointer
                  after:content-['']
                  after:absolute
                  after:left-1/2
                  after:-translate-x-1/2
                  after:bottom-0
                  after:h-[2px]
                  after:w-0
                  after:bg-[#063f7a]
                  after:transition-all
                  after:duration-300
                  hover:after:w-full
                "
              > Sair
</button>
          </li>
        )}
      </ul>
    </nav>
  );
}

export default Navbar;