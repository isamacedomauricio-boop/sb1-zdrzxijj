import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { AttendanceStats } from '../lib/database.types';
import { Download, TrendingUp } from 'lucide-react';
import { exportToCSV, formatDate } from '../lib/utils';

export default function QuantidadeAtendimentos() {
  const [stats, setStats] = useState<AttendanceStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);

    setStartDate(thirtyDaysAgo.toISOString().split('T')[0]);
    setEndDate(today.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (startDate && endDate) {
      loadStats();
    }
  }, [startDate, endDate]);

  const loadStats = async () => {
    try {
      const { data: treatments } = await supabase
        .from('treatment_dates')
        .select('*')
        .gte('data_tratamento', startDate)
        .lte('data_tratamento', endDate)
        .order('data_tratamento', { ascending: true });

      const { data: patients } = await supabase
        .from('patients')
        .select('data_inicio')
        .gte('data_inicio', startDate)
        .lte('data_inicio', endDate);

      const statsMap = new Map<string, AttendanceStats>();

      (treatments || []).forEach((t) => {
        const date = t.data_tratamento;
        if (!statsMap.has(date)) {
          statsMap.set(date, {
            id: '',
            data: date,
            atendidos: 0,
            atendidos_nao_agendados: 0,
            faltou: 0,
            em_fluxo: 0,
            novo: 0,
            total_geral: 0,
            created_at: '',
            updated_at: '',
          });
        }

        const stat = statsMap.get(date)!;
        if (t.atendido && !t.nao_agendado) stat.atendidos++;
        if (t.nao_agendado) stat.atendidos_nao_agendados++;
        if (!t.compareceu) stat.faltou++;
        if (t.em_fluxo) stat.em_fluxo++;
      });

      (patients || []).forEach((p) => {
        if (!p.data_inicio) return;
        if (!statsMap.has(p.data_inicio)) {
          statsMap.set(p.data_inicio, {
            id: '',
            data: p.data_inicio,
            atendidos: 0,
            atendidos_nao_agendados: 0,
            faltou: 0,
            em_fluxo: 0,
            novo: 0,
            total_geral: 0,
            created_at: '',
            updated_at: '',
          });
        }
        const stat = statsMap.get(p.data_inicio)!;
        stat.novo++;
      });

      statsMap.forEach((stat) => {
        stat.total_geral =
          stat.atendidos + stat.atendidos_nao_agendados + stat.faltou + stat.em_fluxo + stat.novo;
      });

      const sortedStats = Array.from(statsMap.values()).sort((a, b) => a.data.localeCompare(b.data));
      setStats(sortedStats);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const exportData = stats.map((s) => ({
      Data: formatDate(s.data),
      Atendidos: s.atendidos,
      'Atendidos Não Agendados': s.atendidos_nao_agendados,
      Faltou: s.faltou,
      'Em Fluxo': s.em_fluxo,
      Novo: s.novo,
      'Total Geral': s.total_geral,
    }));
    exportToCSV(exportData, 'quantidade-atendimentos');
  };

  const getTotals = () => {
    return stats.reduce(
      (acc, stat) => ({
        atendidos: acc.atendidos + stat.atendidos,
        atendidos_nao_agendados: acc.atendidos_nao_agendados + stat.atendidos_nao_agendados,
        faltou: acc.faltou + stat.faltou,
        em_fluxo: acc.em_fluxo + stat.em_fluxo,
        novo: acc.novo + stat.novo,
        total_geral: acc.total_geral + stat.total_geral,
      }),
      { atendidos: 0, atendidos_nao_agendados: 0, faltou: 0, em_fluxo: 0, novo: 0, total_geral: 0 }
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Carregando...</div>
      </div>
    );
  }

  const totals = getTotals();

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <TrendingUp size={28} className="text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-800">Quantidade de Atendimentos</h2>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <Download size={20} />
          Exportar
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex gap-4 mb-6">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Data Início</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Data Fim</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6">
          <div className="bg-green-50 rounded-lg p-4 border border-green-200">
            <div className="text-xs text-green-700 mb-1">Atendidos</div>
            <div className="text-2xl font-bold text-green-900">{totals.atendidos}</div>
          </div>
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <div className="text-xs text-blue-700 mb-1">Não Agendados</div>
            <div className="text-2xl font-bold text-blue-900">{totals.atendidos_nao_agendados}</div>
          </div>
          <div className="bg-red-50 rounded-lg p-4 border border-red-200">
            <div className="text-xs text-red-700 mb-1">Faltou</div>
            <div className="text-2xl font-bold text-red-900">{totals.faltou}</div>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
            <div className="text-xs text-yellow-700 mb-1">Em Fluxo</div>
            <div className="text-2xl font-bold text-yellow-900">{totals.em_fluxo}</div>
          </div>
          <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
            <div className="text-xs text-purple-700 mb-1">Novo</div>
            <div className="text-2xl font-bold text-purple-900">{totals.novo}</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 border-2 border-gray-300">
            <div className="text-xs text-gray-700 mb-1">Total Geral</div>
            <div className="text-2xl font-bold text-gray-900">{totals.total_geral}</div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Data
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Atendidos
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Não Agendados
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Faltou
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Em Fluxo
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Novo
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {stats.map((stat, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium">{formatDate(stat.data)}</td>
                  <td className="px-4 py-3 text-sm text-green-600">{stat.atendidos}</td>
                  <td className="px-4 py-3 text-sm text-blue-600">{stat.atendidos_nao_agendados}</td>
                  <td className="px-4 py-3 text-sm text-red-600">{stat.faltou}</td>
                  <td className="px-4 py-3 text-sm text-yellow-600">{stat.em_fluxo}</td>
                  <td className="px-4 py-3 text-sm text-purple-600">{stat.novo}</td>
                  <td className="px-4 py-3 text-sm font-semibold">{stat.total_geral}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
