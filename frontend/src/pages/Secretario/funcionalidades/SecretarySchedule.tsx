import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../../utils/api';
import useFlashMessage from '../../../hooks/useFlashMessage';
import { AxiosError } from 'axios';
import { sanitizeMedicalText } from '../../../utils/formatters';

interface Doctor {
  _id: string;
  name: string;
  specialties: string[];
}

interface Patient {
  _id: string;
  name: string;
  cpf: string;
}

interface Slot {
  time: string;
  available: boolean;
}

//correcao de fuso
const getLocalDateString = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().split('T')[0];
};

function SecretarySchedule() {
  const { setFlashMessage } = useFlashMessage();
  const navigate = useNavigate();

  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  
  //data corrigida como valor inicial
  const [selectedDate, setSelectedDate] = useState(getLocalDateString());
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedTime, setSelectedTime] = useState('');
  const [notes, setNotes] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    api.get('/secretary/all-patients')
      .then((response) => setPatients(response.data.patients || response.data))
      .catch((err) => console.error("Erro ao carregar pacientes", err));

    api.get('/secretary/doctors') 
      .then((response) => setDoctors(response.data.doctors || response.data))
      .catch((err) => console.error("Erro ao carregar médicos", err));
  }, []);

  useEffect(() => {
    if (!selectedDoctor || !selectedDate) {
      setSlots([]);
      return;
    }

    const fetchSlots = async () => {
      setLoadingSlots(true);
      setSelectedTime(''); 
      try {
        const response = await api.get(`/secretary/availability/${selectedDoctor}?date=${selectedDate}`);
        setSlots(response.data.slots || []);
      } catch (err) {
        console.error("Erro ao buscar horários", err);
        setSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchSlots();
  }, [selectedDoctor, selectedDate]);

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedPatient || !selectedDoctor || !selectedDate || !selectedTime) {
      setFlashMessage("Por favor, preencha todos os campos obrigatórios (Paciente, Médico, Data e Horário).", "error");
      return;
    }

    try {
      const response = await api.post('/secretary/schedule', {
        patientId: selectedPatient,
        doctorId: selectedDoctor,
        date: selectedDate,
        time: selectedTime,
        notes: notes
      });

      setFlashMessage(response.data.message || "Consulta agendada com sucesso!", "success");
      setTimeout(() => navigate('/'), 2000);

    } catch (err: unknown) {
      const error = err as AxiosError<{ message: string }>;
      const msg = error.response?.data?.message || "Erro ao agendar consulta.";
      setFlashMessage(msg, "error");
    }
  };

  return (
    <section className="py-10 px-4 min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link to="/" className="text-blue-600 hover:text-blue-800 font-medium transition-colors flex items-center gap-2">
            &larr; Voltar para a Home
          </Link>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Agendar Nova Consulta</h1>
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm mb-8">
          <label className="block text-sm font-bold text-gray-700 mb-2">1. Escolha o Paciente</label>
          <select 
            value={selectedPatient} 
            onChange={(e) => setSelectedPatient(e.target.value)} 
            className="w-full p-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="" disabled>Selecione o paciente...</option>
            {patients.map(pat => (
              <option key={pat._id} value={pat._id}>
                {pat.name} {pat.cpf && `(CPF: ${pat.cpf})`}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm mb-8 flex flex-col md:flex-row gap-6">
          <div className="flex-1">
            <label className="block text-sm font-bold text-gray-700 mb-2">2. Escolha o Médico</label>
            <select 
              value={selectedDoctor} 
              onChange={(e) => setSelectedDoctor(e.target.value)} 
              className="w-full p-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="" disabled>Selecione um profissional...</option>
              {doctors.map(doc => (
                <option key={doc._id} value={doc._id}>
                  Dr(a). {doc.name} {doc.specialties && doc.specialties.length > 0 ? `— ${doc.specialties.join(', ')}` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-bold text-gray-700 mb-2">3. Escolha a Data</label>
            <input 
              type="date" 
              value={selectedDate} 
              //data local
              min={getLocalDateString()} 
              onChange={(e) => setSelectedDate(e.target.value)} 
              className="w-full p-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm mb-8">
          <h2 className={`text-lg font-bold mb-4 ${selectedDoctor ? 'text-gray-800' : 'text-gray-400'}`}>
            4. Horários Disponíveis
          </h2>
          
          {!selectedDoctor ? (
            <div className="text-center py-10 bg-gray-50 rounded-xl border border-gray-200 border-dashed">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-gray-300 mx-auto mb-3">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
              <p className="text-gray-500 font-medium">Selecione um médico acima para visualizar a agenda livre.</p>
            </div>
          ) : loadingSlots ? (
            <p className="text-blue-500 font-medium animate-pulse">Carregando horários...</p>
          ) : slots.length > 0 ? (
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
              {slots.map((slot, index) => (
                <button
                  key={index}
                  disabled={!slot.available}
                  onClick={(e) => {
                      e.preventDefault();
                      setSelectedTime(slot.time);
                  }}
                  className={`
                    py-2 rounded-lg text-sm font-bold border transition-all
                    ${!slot.available 
                      ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-60 line-through' 
                      : selectedTime === slot.time
                        ? 'bg-blue-600 text-white border-blue-700 shadow-md transform scale-105'
                        : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                    }
                  `}
                >
                  {slot.time}
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 bg-gray-50 rounded-xl border border-gray-200">
              <p className="text-gray-500 italic">O médico não possui horários de atendimento para esta data.</p>
            </div>
          )}
        </div>

        {selectedTime && selectedPatient && (
          <form onSubmit={handleSchedule} className="bg-blue-50 p-6 rounded-2xl border border-blue-200 shadow-sm animate-fade-in-up">
            <h2 className="text-lg font-bold text-blue-900 mb-4">5. Confirmar Agendamento</h2>
            
            <div className="mb-4">
              <p className="text-blue-800">
                Você está agendando para o paciente selecionado no dia <span className="font-bold">{selectedDate.split('-').reverse().join('/')}</span> às <span className="font-bold">{selectedTime}</span>.
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-bold text-blue-900 mb-2">Motivo da consulta / Observações (Opcional)</label>
              <textarea 
                rows={3}
                value={notes}
                onChange={(e) => setNotes(sanitizeMedicalText(e.target.value, 500))}
                placeholder="Ex: Retorno, dor de cabeça constante, rotina..."
                className="w-full p-3 rounded-xl border border-blue-200 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              ></textarea>
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold text-lg hover:bg-blue-700 transition-all shadow-md active:scale-[0.98]">
              Confirmar e Agendar Consulta
            </button>
          </form>
        )}

      </div>
    </section>
  );
}

export default SecretarySchedule;