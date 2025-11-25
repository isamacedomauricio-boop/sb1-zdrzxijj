export const formatDate = (date: string | null): string => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('pt-BR');
};

export const formatPhone = (phone: string | null): string => {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
  }
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
};

export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const getNextTreatmentDate = (currentDate: Date): Date => {
  return addDays(currentDate, 15);
};

export const exportToCSV = (data: unknown[], filename: string): void => {
  if (data.length === 0) return;

  const headers = Object.keys(data[0] as object);
  const csvContent = [
    headers.join(','),
    ...data.map((row) =>
      headers
        .map((header) => {
          const value = (row as Record<string, unknown>)[header];
          const stringValue = value?.toString() || '';
          return `"${stringValue.replace(/"/g, '""')}"`;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const getBirthdaysInMonth = (
  patients: { data_nascimento: string | null }[],
  month: number,
  year: number
): typeof patients => {
  return patients.filter((p) => {
    if (!p.data_nascimento) return false;
    const birthday = new Date(p.data_nascimento);
    return birthday.getMonth() === month && birthday.getFullYear() <= year;
  });
};

export const getCurrentMonthYear = (): { month: number; year: number } => {
  const now = new Date();
  return { month: now.getMonth(), year: now.getFullYear() };
};
