import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../../utils/api';
import useFlashMessage from '../../../hooks/useFlashMessage';
import { AxiosError } from 'axios';

import { generateVisualSlots, weekDays } from '../../../utils/doctorUtils';
import { sanitizeMedicalText } from '../../../utils/formatters';

interface ScheduleItem {
  _id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDuration: number;
}

function DoctorSchedule() {
  const { setFlashMessage } = useFlashMessage();

  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [dayOfWeek, setDayOfWeek] = useState(0);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [slotDuration, setSlotDuration] = useState(30);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [bookedTimesOnly, setBookedTimesOnly] = useState<string[]>([]);
  const [patientList, setPatientList] = useState<{ id: string, patientName: string, date: string, time: string, reason?: string, status: string, fullDate: string }[]>([]);

  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [confirmCompleteId, setConfirmCompleteId] = useState<string | null>(null);
  const [completionNotes, setCompletionNotes] = useState('');

  const fetchSchedules = useCallback(async () => {
    try {
      const response = await api.get('/doctor/schedule');
      setSchedules(response.data);
    } catch (err) {
      console.error("Erro ao buscar agenda:", err);
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      await fetchSchedules();
    };
    loadData();
  }, [fetchSchedules]);

  useEffect(() => {
    let isMounted = true;

    const loadDayInfo = async () => {
      try {
        const resOccupied = await api.get(`/doctor/appointments-day?date=${selectedDate}`);
        const resPatients = await api.get(`/doctor/patient-list?date=${selectedDate}`);

        if (isMounted) {
          const dataOccupied = resOccupied.data;
          if (dataOccupied.length > 0 && typeof dataOccupied[0] === 'object') {
            setBookedTimesOnly(dataOccupied.map((item: { time: string }) => item.time));
          } else {
            setBookedTimesOnly(dataOccupied);
          }

          setPatientList(resPatients.data);
        }
      } catch (err) {
        console.error("Erro ao buscar dados do dia:", err);
        if (isMounted) {
          setBookedTimesOnly([]);
          setPatientList([]);
        }
      }
    };

    loadDayInfo();
    return () => { isMounted = false };
  }, [selectedDate]);

  const handleCancelAppointment = async (id: string) => {
    try {
      const response = await api.patch(`/doctor/cancel/${id}`);
      setFlashMessage(response.data.message || "Consulta cancelada com sucesso.", "success");

      setPatientList(prev => prev.filter(p => p.id !== id));
      setConfirmCancelId(null);
    } catch (err: unknown) {
      const error = err as AxiosError<{ message: string }>;
      const msg = error.response?.data?.message || "Erro ao cancelar consulta.";
      setFlashMessage(msg, "error");
      setConfirmCancelId(null);
    }
  };

  const handleCompleteAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmCompleteId) return;

    try {
      const response = await api.patch(`/patient/complete/${confirmCompleteId}`, {
        notes: completionNotes
      });
      setFlashMessage(response.data.message || "Consulta concluída com sucesso!", "success");

      setPatientList(prev => prev.filter(p => p.id !== confirmCompleteId));
      closeCompleteModal();
    } catch (err: unknown) {
      const error = err as AxiosError<{ message: string }>;
      const msg = error.response?.data?.message || "Erro ao concluir consulta.";
      setFlashMessage(msg, "error");
    }
  };

  const closeCompleteModal = () => {
    setConfirmCompleteId(null);
    setCompletionNotes('');
  };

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
    <section className="py-10 px-4 relative">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link to="/" className="text-[#095bb0] hover:text-[#063f7a] font-medium transition-colors flex items-center gap-2">
            &larr; Voltar para a Home
          </Link>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-8 font-medium">Minha Agenda de Atendimento</h1>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm mb-10">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Configurar Novo Período</h2>
          <form onSubmit={handleAddSchedule} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Dia da Semana</label>
              <select value={dayOfWeek} onChange={(e) => setDayOfWeek(Number(e.target.value))} className="w-full p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500">
                {weekDays.map((day, index) => (
                  <option key={index} value={index} className="capitalize">{day}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Início</label>
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required className="w-full p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Fim</label>
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required className="w-full p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Duração</label>
              <select value={slotDuration} onChange={(e) => setSlotDuration(Number(e.target.value))} className="w-full p-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500">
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

        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-blue-50 p-6 rounded-2xl border border-blue-100">
          <div>
            <h2 className="text-blue-900 font-bold text-lg">Visualizar Ocupação</h2>
            <p className="text-blue-700 text-sm">Selecione uma data para ver os horários ocupados</p>
          </div>
          <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="p-3 rounded-xl border border-blue-200 outline-none focus:ring-2 focus:ring-blue-400 font-medium text-gray-700 shadow-sm" />
        </div>

        <div className="space-y-6 mb-12">
          <h2 className="text-xl font-bold text-gray-800 mb-4 font-medium">Slots por Dia da Semana</h2>
          {schedules.map((item) => {
            const dateObj = new Date(selectedDate + 'T00:00:00');
            const isSelectedDayOfWeek = item.dayOfWeek === dateObj.getDay();
            return (
              <div key={item._id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4 border-b pb-4">
                  <h3 className="font-bold text-gray-900 capitalize text-lg">
                    {weekDays[item.dayOfWeek]}
                    {isSelectedDayOfWeek && (
                      <span className="ml-2 text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full">
                        Dia Selecionado ({selectedDate.split('-').reverse().join('-')})
                      </span>
                    )}
                  </h3>
                  <button onClick={() => handleDelete(item.dayOfWeek)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>
                  </button>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-10 gap-2">
                  {generateVisualSlots(item.startTime, item.endTime, item.slotDuration).map((slot) => (
                    <div key={slot} className={`border py-1.5 rounded text-xs font-bold text-center ${isSelectedDayOfWeek && bookedTimesOnly.includes(slot) ? 'bg-gray-100 text-gray-400 border-gray-200 line-through opacity-60' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                      {slot}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Próximas Consultas</h2>
          <div className="grid gap-4">
            {patientList.length > 0 ? (
              patientList.map((p) => {
                const now = new Date();
                const appointmentStart = new Date(`${selectedDate}T${p.time}:00`);
                const canComplete = now >= appointmentStart;

                return (
                  <div key={p.id} className="bg-white p-4 rounded-xl border border-gray-200 flex justify-between items-center shadow-sm">
                    <div className="flex-1 mr-4">
                      <p className="text-xs text-gray-500 font-bold uppercase">
                        {new Date(p.fullDate).toLocaleDateString('pt-BR', { timeZone: 'UTC', day: '2-digit', month: '2-digit' })} às {p.time}
                      </p>

                      <p className="text-lg font-bold text-gray-900 leading-tight">{p.patientName}</p>
                      <div className="mt-2 bg-gray-50 p-2 rounded border border-gray-100">
                        <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-0.5">Motivo / Observações:</p>
                        <p className="text-sm text-gray-700 italic line-clamp-2">
                          {p.reason && p.reason.trim() !== '' ? p.reason : "Nenhum motivo informado pelo paciente."}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-bold shadow-sm">Agendado</span>

                      <div className="flex gap-2 mt-1">
                        {confirmCancelId === p.id ? (
                          <div className="flex gap-2 animate-fade-in-up">
                            <button
                              onClick={() => setConfirmCancelId(null)}
                              className="text-[10px] font-black uppercase tracking-widest bg-gray-100 text-gray-600 hover:bg-gray-200 px-3 py-1.5 rounded-lg transition-all shadow-sm"
                            >
                              Voltar
                            </button>
                            <button
                              onClick={() => handleCancelAppointment(p.id)}
                              className="text-[10px] font-black uppercase tracking-widest bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-all shadow-sm"
                            >
                              Confirmar Falta
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button
                              onClick={() => setConfirmCompleteId(p.id)}
                              disabled={!canComplete}
                              title={!canComplete ? "A consulta só pode ser concluída após o seu horário de início." : "Concluir consulta"}
                              className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg transition-all shadow-sm ${!canComplete
                                ? 'bg-gray-200 text-gray-500 opacity-70 cursor-not-allowed'
                                : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                                }`}
                            >
                              Concluir
                            </button>
                            <button
                              onClick={() => setConfirmCancelId(p.id)}
                              className="text-[10px] font-black uppercase tracking-widest bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-all shadow-sm"
                            >
                              Desmarcar
                            </button>
                          </div>
                        )}
                      </div>

                    </div>
                  </div>
                )
              })
            ) : (
              <p className="text-gray-400 italic">Nenhuma consulta pendente para a data selecionada.</p>
            )}
          </div>
        </div>
      </div>

      {confirmCompleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in-up">

            <div className="bg-blue-600 p-4 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">Concluir Atendimento</h3>
              <button onClick={closeCompleteModal} className="text-blue-200 hover:text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <form onSubmit={handleCompleteAppointment} className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-bold text-gray-700 mb-2">Resumo do Atendimento / Prontuário</label>
                <textarea
                  required
                  rows={5}
                  value={completionNotes}
                  onChange={(e) => {
                    const noSymbols = e.target.value.replace(/[$<>{}]/g, '');
                    setCompletionNotes(sanitizeMedicalText(noSymbols, 1000));
                  }}
                  placeholder="Digite o resumo do atendimento..."
                  className="w-full p-4 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500 resize-none text-gray-700 leading-relaxed bg-gray-50 focus:bg-white transition-all"
                ></textarea>
                <p className="text-xs text-gray-500 mt-2 font-medium">
                  Este texto será salvo no histórico permanente do paciente.
                </p>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={closeCompleteModal}
                  className="px-5 py-2.5 font-bold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors shadow-md active:scale-[0.98]"
                >
                  Salvar e Concluir
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </section>
  );
}

export default DoctorSchedule;