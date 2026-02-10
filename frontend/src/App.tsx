import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

//importa componentes
import Navbar from './layout/Navbar';
import Footer from './layout/Footer';
import Login from './pages/Auth/Login';


const Register = () => <div className='text-center mt-10'>Página de Registro (Em construção)</div>;

function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-gray-100">
        
        <Navbar />
        
        <main className="flex-grow container mx-auto px-4">
          <Routes>
            {/* Rota Raiz agora chama o Login */}
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Routes>
        </main>
        
        <Footer />
        
      </div>
    </Router>
  );
}

export default App;