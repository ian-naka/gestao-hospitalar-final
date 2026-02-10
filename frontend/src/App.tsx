import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

//importa componentes
import Navbar from './layout/Navbar';
import Footer from './layout/Footer';
import Container from './layout/Container';

import Login from './pages/Auth/Login';


function App() {
  return (
    <Router>

      <div className="flex flex-col min-h-screen bg-gray-50">
        <Navbar />
        <Container>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
          </Routes>
        </Container>
        <Footer />
        
      </div>
    </Router>
  );
}

export default App;