import type { AxiosResponse } from 'axios';

export const weekDays = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

//converte hh:mm para minutos totais para calculos
export const timeToMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

//converte minutos totais de volta para o formato hh:mm
export const minutesToTime = (totalMinutes: number): string => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

//gera os slots de horario 
export function generateVisualSlots(startTime: string, endTime: string, slotDuration: number) {
  const slots = [];
  
  const parse = (timeStr: string) => {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  };
  
  const format = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  let current = parse(startTime);
  const end = parse(endTime);
  
  //define os horários de almoço
  const lunchStart = parse('12:00');
  const lunchEnd = parse('13:00');

  while (current + slotDuration <= end) {
    //pula o almoço na interface
    if (current >= lunchStart && current < lunchEnd) {
      current = lunchEnd;
      continue;
    }
    slots.push(format(current));
    current += slotDuration;
  }
  
  return slots;
}

//array de dias para uso global

export const downloadBlobFile = (response: AxiosResponse, fileName: string) => {
  // cria um link temporario na memoria do navegador
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  
  link.href = url;
  link.setAttribute('download', `${fileName}.pdf`);

  // adiciona o link ao documento, clica e remove
  document.body.appendChild(link);
  link.click();
  
  if (link.parentNode) {
    link.parentNode.removeChild(link);
  }

  // limpa o cache da url para nao vazar memoria
  window.URL.revokeObjectURL(url);
};