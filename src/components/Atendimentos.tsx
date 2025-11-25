import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { TreatmentDate } from '../lib/database.types';
import { Calendar } from 'lucide-react';

interface DailyStats {
  atendidos: number;
  atendidos_nao_agendados: number;
  faltou: number;
  em_fluxo: number;
  novo: number;
  total_geral: number;
}

export default function Atendimentos() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [stats, setStats] = useState<DailyStats>({
    atendidos: 0,
    atendidos_nao_agendados: 0,
    faltou: 0,
    em_fluxo: 0,
    novo: 0,
    total_geral: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDailyStats();
  }, [selectedDate]);

  const loadDailyStats = async () => {
    try {
      const { data, error } = await supabase
        .from('treatment_dates')
        .select('*')
        .eq('data_tratamento', selectedDate);

      if (error) throw error;

      const treatments = data || [];

      const atendidos = treatments.filter((t) => t.atendido && !t.nao_agendado).length;
      const atendidos_nao_agendados = treatments.filter((t) => t.nao_agendado).length;
      const faltou = treatments.filter((t) => !t.compareceu).length;
      const em_fluxo = treatments.filter((t) => t.em_fluxo).length;

      const { data: newPatients } = await supabase
        .from('patients')
        .select('id')
        .eq('data_inicio', selectedDate);

      const novo = newPatients?.length || 0;

      const total_geral = atendidos + atendidos_nao_agendados + faltou + em_fluxo + novo;

      setStats({
        atendidos,
        atendidos_nao_agendados,
        faltou,
        em_fluxo,
        novo,
        total_geral,
      });
    } catch (error) {
      console.error('Error loading daily stats:', error);
    } finally {
      setLoading(false);
    }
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
      <div className="flex items-center gap-3">
        <Calendar size={28} className="text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-800">Atendimentos do Dia</h2>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center gap-4 mb-6">
          <label className="text-gray-700 font-medium">Selecionar Data:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 shadow-sm">
            <div className="text-sm text-green-700 font-medium mb-2">Atendidos</div>
            <div className="text-3xl font-bold text-green-900">{stats.atendidos}</div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 shadow-sm">
            <div className="text-sm text-blue-700 font-medium mb-2">Atendidos Não Agendados</div>
            <div className="text-3xl font-bold text-blue-900">{stats.atendidos_nao_agendados}</div>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-6 shadow-sm">
            <div className="text-sm text-red-700 font-medium mb-2">Faltou</div>
            <div className="text-3xl font-bold text-red-900">{stats.faltou}</div>
          </div>

          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-6 shadow-sm">
            <div className="text-sm text-yellow-700 font-medium mb-2">Em Fluxo</div>
            <div className="text-3xl font-bold text-yellow-900">{stats.em_fluxo}</div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 shadow-sm">
            <div className="text-sm text-purple-700 font-medium mb-2">Novo</div>
            <div className="text-3xl font-bold text-purple-900">{stats.novo}</div>
          </div>

          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-6 shadow-sm border-2 border-gray-300">
            <div className="text-sm text-gray-700 font-medium mb-2">Total Geral</div>
            <div className="text-3xl font-bold text-gray-900">{stats.total_geral}</div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <div className="text-sm text-blue-800">
            <strong>Resumo:</strong> No dia {new Date(selectedDate).toLocaleDateString('pt-BR')}, foram
            registrados <strong>{stats.total_geral}</strong> atendimentos no total.
          </div>
        </div>
      </div>
    </div>
  );
}
