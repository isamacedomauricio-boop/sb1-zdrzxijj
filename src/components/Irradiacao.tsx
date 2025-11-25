import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Patient } from '../lib/database.types';
import { formatDate, exportToCSV } from '../lib/utils';
import { Download, Radio } from 'lucide-react';

export default function Irradiacao() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadIrradiacaoPatients();
  }, []);

  const loadIrradiacaoPatients = async () => {
    try {
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .or(
          'situacao.eq.Irradiação,situacao.eq.Irradiação/Encarnado,situacao.eq.Irradiação/Desencarnado,situacao.eq.Irradiação/Tratamento'
        )
        .order('nome_paciente', { ascending: true });

      if (error) throw error;
      setPatients(data || []);
    } catch (error) {
      console.error('Error loading irradiacao patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const exportData = patients.map((p) => ({
      Número: p.numero,
      Nome: p.nome_paciente,
      Telefone: p.telefone || '',
      Situação: p.situacao,
      'Tipo Irradiação': p.irradiacao_tipo || '',
      'Data Início': formatDate(p.data_inicio),
      Motivo: p.motivo_tratamento || '',
      Observação: p.observacao || '',
    }));
    exportToCSV(exportData, 'pacientes-irradiacao');
  };

  const getIrradiacaoColor = (situacao: string): string => {
    switch (situacao) {
      case 'Irradiação/Encarnado':
        return 'bg-blue-100 text-blue-800';
      case 'Irradiação/Desencarnado':
        return 'bg-purple-100 text-purple-800';
      case 'Irradiação/Tratamento':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Radio size={28} className="text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-800">Pacientes em Irradiação</h2>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <Download size={20} />
          Exportar Relatório
        </button>
      </div>

      {patients.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          Nenhum paciente em irradiação no momento
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Nº
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Nome do Paciente
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Telefone
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Situação
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Data Início
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Motivo
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {patients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{patient.numero}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {patient.nome_paciente}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{patient.telefone}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs ${getIrradiacaoColor(patient.situacao)}`}>
                        {patient.situacao}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {formatDate(patient.data_inicio)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {patient.motivo_tratamento}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-600">Total em Irradiação</div>
              <div className="text-2xl font-bold text-gray-900">{patients.length}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-600">Encarnados</div>
              <div className="text-2xl font-bold text-blue-600">
                {patients.filter((p) => p.situacao === 'Irradiação/Encarnado').length}
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-600">Desencarnados</div>
              <div className="text-2xl font-bold text-purple-600">
                {patients.filter((p) => p.situacao === 'Irradiação/Desencarnado').length}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
