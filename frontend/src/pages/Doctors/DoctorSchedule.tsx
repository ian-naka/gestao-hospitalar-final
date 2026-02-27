import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom'; //importando o link para navegação
import api from '../../utils/api';
import useFlashMessage from '../../hooks/useFlashMessage';

//importando as funcoes e constantes do arquivo de utils
import { generateVisualSlots, weekDays } from '../../utils/scheduleUtils';

interface ScheduleItem {
  _id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDuration: number;
}

function DoctorSchedule() {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const { setFlashMessage } = useFlashMessage();
  
  const [dayOfWeek, setDayOfWeek] = useState(0);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [slotDuration, setSlotDuration] = useState(30);

  //busca os horarios salvos no banco
  const fetchSchedules = useCallback(async () => {
    try {
      const response = await api.get('/doctor/schedule');
      setSchedules(response.data);
    } catch (err) {
      console.error("erro ao buscar agenda:", err);
    }
  }, []);

  useEffect(() => {
    //eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSchedules();
  }, [fetchSchedules]);

  //envia novo periodo para o controller
  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    const scheduleData = {
      dayOfWeek: Number(dayOfWeek),
      startTime,
      endTime,
      slotDuration: Number(slotDuration)
    };

    try {
      const response = await api.post('/doctor/schedule', scheduleData);
      setFlashMessage(response.data.message, 'success');
      fetchSchedules(); 
      setStartTime('');
      setEndTime('');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      const msg = error.response?.data?.message || "Erro ao salvar horário";
      setFlashMessage(msg, 'error');
    }
  };

  //remove o dia selecionado 
  const handleDelete = async (day: number) => {
    try {
      const response = await api.delete(`/doctor/schedule/${day}`);
      setFlashMessage(response.data.message, 'success');
      setSchedules(prev => prev.filter(s => s.dayOfWeek !== day));
    } catch {
      setFlashMessage("Erro ao excluir", 'error');
    }
  };

  return (
    <section className="py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link to="/" className="text-[#095bb0] hover:text-[#063f7a] font-medium transition-colors flex items-center gap-2">
            &larr; Voltar para a Home
          </Link>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-8 font-medium">Minha Agenda de Atendimento</h1>

        {/* cadastro de horario */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm mb-10">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Configurar Novo Período</h2>
          <form onSubmit={handleAddSchedule} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Dia da Semana</label>
              <select 
                value={dayOfWeek} 
                onChange={(e) => setDayOfWeek(Number(e.target.value))}
                className="w-full p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500"
              >
                {weekDays.map((day, index) => (
                  <option key={index} value={index} className="capitalize">{day}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Início</label>
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required className="w-full p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Fim</label>
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required className="w-full p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Duração</label>
              <select 
                value={slotDuration} 
                onChange={(e) => setSlotDuration(Number(e.target.value))}
                className="w-full p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={15}>15 minutos</option>
                <option value={30}>30 minutos</option>
                <option value={60}>1 hora</option>
              </select>
            </div>
            <button type="submit" className="bg-blue-600 text-white p-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-all active:scale-95">
              Adicionar
            </button>
          </form>
        </div>

        {/* lista de horarios com slots visuais */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 font-medium">Horários e Slots Disponíveis</h2>
          {schedules.map((item) => (
            <div key={item._id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-4 border-b pb-4">
                <div>
                  <h3 className="font-bold text-gray-900 capitalize text-lg">{weekDays[item.dayOfWeek]}</h3>
                  <p className="text-gray-500 text-sm">
                    Atendimento das {item.startTime} até {item.endTime}
                  </p>
                </div>
                <button onClick={() => handleDelete(item.dayOfWeek)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Excluir dia">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>
                </button>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                {generateVisualSlots(item.startTime, item.endTime, item.slotDuration).map((slot) => (
                  <div key={slot} className="bg-blue-50 text-blue-700 border border-blue-100 py-1.5 rounded text-xs font-bold text-center">
                    {slot}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {schedules.length === 0 && (
             <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-300 text-gray-400">
               Nenhum horário configurado para sua agenda.
             </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default DoctorSchedule;