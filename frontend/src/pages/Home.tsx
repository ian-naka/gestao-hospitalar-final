import { useContext } from 'react';
import { Context } from '../context/UserContext';
import SecretaryHome from './Dashboards/SecretaryHome';
import DoctorHome from './Dashboards/DoctorHome';
import PatientHome from './Dashboards/PatientHome';

function Home() {
  const { authenticated } = useContext(Context);

  if (!authenticated) return null;

  const role = localStorage.getItem('userRole'); 

  if (role === 'Doctor') {
    return <DoctorHome />;
  }

  if (role === 'Patient') {
    return <PatientHome />;
  }

  return <SecretaryHome />;
}

export default Home;