import { useContext } from 'react';
import { Context } from '../context/UserContext';
import SecretaryHome from './Secretario/SecretaryHome';
import DoctorHome from './Doctors/DoctorHome';
import PatientHome from './Patients/PatientHome';

function Home() {
  const { authenticated, userRole } = useContext(Context);

  if (!authenticated) return null;

  if (userRole === 'Doctor') {
    return <DoctorHome />;
  }

  if (userRole === 'Patient') {
    return <PatientHome />;
  }

  return <SecretaryHome />;
}

export default Home;