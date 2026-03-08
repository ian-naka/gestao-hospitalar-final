import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

//importa componentes
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Container from './components/layout/Container';
import Message from './components/layout/Message';
import { PrivateRoute } from './components/layout/PrivateRoute';

import Login from './pages/Auth/Login';
import Home from './pages/Home';

//secretary
import RegisterPatient from './pages/Secretario/funcionalidades/RegisterPatient';
import Doctors from './pages/Secretario/funcionalidades/Doctors';
import RegisterDoctor from './pages/Secretario/funcionalidades/RegisterDoctor';
import Visits from './pages/Secretario/funcionalidades/Visits';
import Patients from './pages/Secretario/funcionalidades/Patients';
import EditDoctor from './pages/Secretario/funcionalidades/EditDoctor';
import EditPatient from './pages/Secretario/funcionalidades/EditPatients';
import SecretarySchedule from './pages/Secretario/funcionalidades/SecretarySchedule';
import SecretaryHistory from './pages/Secretario/funcionalidades/SecretaryHistory';
import SecretaryNext from './pages/Secretario/funcionalidades/SecretaryNext';

//doutor
import DoctorSchedule from './pages/Doctors/funcionalidades/DoctorSchedule';
import DoctorDocuments from './pages/Doctors/funcionalidades/DoctorDocuments';
import DoctorHistory from './pages/Doctors/funcionalidades/DoctorHistory';
import DoctorProfile from './pages/Doctors/funcionalidades/DoctorProfile';

//paciente
import PatientSchedule from './pages/Patients/funcionalidades/PatientSchedule';
import PatientDocuments from './pages/Patients/funcionalidades/PatientDocuments'
import PatientHistory from './pages/Patients/funcionalidades/PatientHistory'
import PatientProfile from './pages/Patients/funcionalidades/PatientProfile';

import { UserProvider } from './context/UserContext';


function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-[radial-gradient(circle_at_center,_#ffffff_25%,_#f3f4f6_60%,_#bfdbfe_100%)]">
        <UserProvider>
          <Navbar />
          <Message />
          <Container>
            <Routes>
              <Route path="/login" element={<Login />} />

              <Route path="/" element={
                <PrivateRoute>
                  <Home />
                </PrivateRoute>
              } />
              <Route path="/secretario/pacientes" element={
                <PrivateRoute role="Secretary">
                  <Patients />
                </PrivateRoute>
              } />

              <Route path="/secretario/paciente/novo" element={
                <PrivateRoute role="Secretary">
                  <RegisterPatient />
                </PrivateRoute>
              } />

              <Route path="/secretario/medicos" element={
                <PrivateRoute role="Secretary">
                  <Doctors />
                </PrivateRoute>
              } />

              <Route path="/secretario/medico/novo" element={
                <PrivateRoute role="Secretary">
                  <RegisterDoctor />
                </PrivateRoute>
              } />

              <Route path="/visitas" element={
                <PrivateRoute role="Secretary">
                  <Visits />
                </PrivateRoute>
              } />

              <Route path="/secretario/paciente/editar/:id" element={
                <PrivateRoute role="Secretary">
                  <EditPatient />
                </PrivateRoute>
              } />

              <Route path="/secretario/medico/editar/:id" element={
                <PrivateRoute role="Secretary">
                  <EditDoctor />
                </PrivateRoute>
              } />

              <Route path="/secretario/agendar" element={
                <PrivateRoute role="Secretary">
                  <SecretarySchedule />
                </PrivateRoute>
              } />

              <Route path="/secretario/historico" element={
                <PrivateRoute role="Secretary">
                  <SecretaryHistory />
                </PrivateRoute>
              } />
              <Route path="/secretario/proximas-consultas" element={
                <PrivateRoute role="Secretary">
                  <SecretaryNext />
                </PrivateRoute>
              } />
              
              <Route path="/medico/agenda" element={
                <PrivateRoute role="Doctor">
                  <DoctorSchedule/>
                </PrivateRoute>
              } />
              <Route path="/medico/documentos" element={
                <PrivateRoute role="Doctor">
                  <DoctorDocuments/>
                </PrivateRoute>
              } />
              <Route path="/medico/prontuario" element={
                <PrivateRoute role="Doctor">
                  <DoctorHistory/>
                </PrivateRoute>
              } />
              <Route path="/medico/editar" element={
                <PrivateRoute role="Doctor">
                  <DoctorProfile/>
                </PrivateRoute>
              } />
              <Route path="/paciente/consulta" element={
                <PrivateRoute role="Patient">
                  <PatientSchedule/>
                </PrivateRoute>
              } />
              <Route path="/paciente/documentos" element={
                <PrivateRoute role="Patient">
                  <PatientDocuments/>
                </PrivateRoute>
              } />
              <Route path="/paciente/historico" element={
                <PrivateRoute role="Patient">
                  <PatientHistory/>
                </PrivateRoute>
              } />
              <Route path="/paciente/editar" element={
                <PrivateRoute role="Patient">
                  <PatientProfile/>
                </PrivateRoute>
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