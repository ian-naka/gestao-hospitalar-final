import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

//importa componentes
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Container from './components/layout/Container';
import Message from './components/layout/Message';

import Login from './pages/Auth/Login';
import Home from './pages/Home';
import RegisterPatient from './pages/Secretario/funcionalidades/RegisterPatient';
import Doctors from './pages/Secretario/funcionalidades/Doctors';
import RegisterDoctor from './pages/Secretario/funcionalidades/RegisterDoctor';
import Visits from './pages/Secretario/funcionalidades/Visits';
import Patients from './pages/Secretario/funcionalidades/Patients';
import EditDoctor from './pages/Secretario/funcionalidades/EditDoctor';
import EditPatient from './pages/Secretario/funcionalidades/EditPatients';

import { UserProvider, Context } from './context/UserContext';
import React, { useContext } from 'react';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { authenticated } = useContext(Context);
  

  return authenticated ? <>{children}</> : <Navigate to="/login" />;
}

function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-[radial-gradient(circle_at_center,_#ffffff_25%,_#f3f4f6_60%,_#bfdbfe_100%)]">
      <UserProvider>
        <Navbar />
        <Message/>
        <Container>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={
                <PrivateRoute>
                  <Home />
                </PrivateRoute>
              } />
            <Route path="/secretario/pacientes" element={
                <PrivateRoute>
                 <Patients />
                </PrivateRoute>
              } 
                />
            <Route path="/secretario/paciente/novo" element={
                <PrivateRoute>
                 <RegisterPatient />
                </PrivateRoute>
              } 
                />
            <Route path="/secretario/medicos" element={
                <PrivateRoute><Doctors /></PrivateRoute>
            } />
            <Route path="/secretario/medico/novo" element={
                <PrivateRoute><RegisterDoctor /></PrivateRoute>
            } />
            <Route path="/visitas" element={
                <PrivateRoute><Visits /></PrivateRoute>
            } />
            <Route path="/secretario/paciente/editar/:id" element={
              <PrivateRoute><EditPatient /></PrivateRoute>
          } />
                      
            <Route path="/secretario/medico/editar/:id" element={
              <PrivateRoute><EditDoctor /></PrivateRoute>
          } />
          </Routes>
          
        </Container>
        <Footer />
      </UserProvider>  
      </div>
    </Router>
  );
}

export default App;