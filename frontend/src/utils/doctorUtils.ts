import type { AxiosResponse } from 'axios';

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
export const generateVisualSlots = (start: string, end: string, duration: number): string[] => {
  const slots: string[] = [];
  let current = timeToMinutes(start);
  const endMin = timeToMinutes(end);

  const lunchStart = 720; //12:00 em minutos
  const lunchEnd = 780;   //13:00 em minutos

  while (current + duration <= endMin) {
    //verifica se o slot colide com o horario de almoco
    if (current >= lunchStart && current < lunchEnd) {
      current = lunchEnd; //pula direto para o fim do almoco
      continue;
    }

    slots.push(minutesToTime(current));
    current += duration;
  }
  return slots;
};

//array de dias para uso global
export const weekDays = [
  'domingo', 'segunda-feira', 'terca-feira', 
  'quarta-feira', 'quinta-feira', 'sexta-feira', 'sabado'
];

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