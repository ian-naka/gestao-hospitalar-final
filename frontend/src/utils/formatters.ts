//limpa o texto, permitindo apenas letras e espaços
export function sanitizeSearchInput(value: string, maxLength: number = 125) {
  const sanitized = value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚâêîôûÂÊÎÔÛãõÃÕçÇ\s]/g, '');
  
  return sanitized.slice(0, maxLength);
}

//formata o CPF 
export function formatCPF(cpf: string) {
  if (!cpf) return '';
  const numericCpf = cpf.replace(/\D/g, '');
  return numericCpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

//formata o número do quarto 
export function formatRoomNumber(value: string) {
  const cleaned = value.toUpperCase().replace(/[^0-9A-Z]/g, '');
  const numbers = cleaned.slice(0, 3).replace(/[^0-9]/g, '');
  
  let letter = '';
  if (numbers.length === 3) {
    letter = cleaned.slice(3, 4).replace(/[^A-Z]/g, '');
  }
  
  if (letter) {
    return `${numbers}-${letter}`;
  }
  return numbers;
}

//formata o número de telefone (00) 00000-0000 ou (00) 0000-0000
export function formatPhone(value: string) {
  if (!value) return '';
  
  let v = value.replace(/\D/g, '');
  
  v = v.slice(0, 11);
  
  if (v.length <= 2) {
    return v;
  }
  if (v.length <= 6) {
    return `(${v.slice(0, 2)}) ${v.slice(2)}`;
  }
  if (v.length <= 10) {
    return `(${v.slice(0, 2)}) ${v.slice(2, 6)}-${v.slice(6)}`;
  }
  
  return `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
}


export function formatCRM(crm: string) {
  if (!crm) return '';
  
  const cleaned = crm.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  
  const numbers = cleaned.replace(/\D/g, '');
  const letters = cleaned.replace(/[0-9]/g, '').slice(0, 2); 

  if (letters) {
    return `${numbers}/${letters}`;
  }
  return numbers;
}

export function sanitizeMedicalText(value: string, maxLength: number) {
  const noTags = value.replace(/<[^>]*>?/gm, '');
  //limita o tamanho para não sobrecarregar o banco/PDF
  return noTags.slice(0, maxLength);
}