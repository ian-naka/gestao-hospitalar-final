import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

//importa componentes
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Container from './components/layout/Container';

import Login from './pages/Auth/Login';
import { UserProvider } from './context/UserContext';

function App() {
  return (
    <Router>
      
      <div className="flex flex-col min-h-screen bg-gray-50">
      <UserProvider>
        <Navbar />
        <Container>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
          </Routes>
        </Container>
        <Footer />
      </UserProvider>  
      </div>
    </Router>
  );
}

export default App;