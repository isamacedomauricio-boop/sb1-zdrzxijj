import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Patient } from '../lib/database.types';
import { formatDate, exportToCSV } from '../lib/utils';
import { Download, Calendar } from 'lucide-react';

export default function Aniversariantes() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);

  const months = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ];

  useEffect(() => {
    loadBirthdays();
  }, [selectedMonth]);

  const loadBirthdays = async () => {
    try {
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .not('data_nascimento', 'is', null)
        .order('data_nascimento', { ascending: true });

      if (error) throw error;

      const filtered = (data || []).filter((p) => {
        if (!p.data_nascimento) return false;
        const birthDate = new Date(p.data_nascimento);
        return birthDate.getMonth() === selectedMonth;
      });

      setPatients(filtered);
    } catch (error) {
      console.error('Error loading birthdays:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const exportData = patients.map((p) => ({
      Nome: p.nome_paciente,
      Telefone: p.telefone || '',
      'Data de Nascimento': formatDate(p.data_nascimento),
      Idade: calculateAge(p.data_nascimento),
    }));
    exportToCSV(exportData, `aniversariantes-${months[selectedMonth]}`);
  };

  const calculateAge = (birthDate: string | null): number => {
    if (!birthDate) return 0;
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Aniversariantes</h2>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <Download size={20} />
          Exportar
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center gap-4 mb-4">
          <Calendar size={20} className="text-gray-600" />
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="border rounded-lg px-4 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {months.map((month, index) => (
              <option key={index} value={index}>
                {month}
              </option>
            ))}
          </select>
          <span className="text-gray-600">{selectedYear}</span>
        </div>

        {patients.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Nenhum aniversariante em {months[selectedMonth]}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Nome
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Telefone
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Data de Nascimento
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Idade
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {patients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {patient.nome_paciente}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{patient.telefone}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {formatDate(patient.data_nascimento)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {calculateAge(patient.data_nascimento)} anos
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 text-sm text-gray-600">
          Total de aniversariantes em {months[selectedMonth]}:{' '}
          <span className="font-semibold">{patients.length}</span>
        </div>
      </div>
    </div>
  );
}
