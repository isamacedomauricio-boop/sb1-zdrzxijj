import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Patient, Escala, Situacao } from '../lib/database.types';
import { formatDate, exportToCSV } from '../lib/utils';
import { Download, Plus, Edit2, Trash2, Save, X } from 'lucide-react';

export default function Base() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<Partial<Patient>>({});

  const escalas: Escala[] = ['Permanente', 'Sam1', 'Sam1*', 'Sam2', 'Sam3', 'Folgas'];
  const situacoes: Situacao[] = [
    'Aguardar',
    'Ativa',
    'Irradiação',
    'Irradiação/Encarnado',
    'Irradiação/Desencarnado',
    'Irradiação/Tratamento',
    'Sem Retorno',
    'Desencarnado(a)',
    'Retirar',
    'Novo',
    'Permanente',
  ];

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .order('numero', { ascending: true });

      if (error) throw error;
      setPatients(data || []);
    } catch (error) {
      console.error('Error loading patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    try {
      const maxNumero = patients.length > 0 ? Math.max(...patients.map((p) => p.numero)) : 0;
      const { error } = await supabase.from('patients').insert({
        numero: maxNumero + 1,
        nome: formData.nome || '',
        nome_paciente: formData.nome_paciente || '',
        telefone: formData.telefone || null,
        data_nascimento: formData.data_nascimento || null,
        escala: formData.escala || 'Sam1',
        situacao: formData.situacao || 'Aguardar',
        alta: formData.alta || false,
        faltas: formData.faltas || 0,
        data_inicio: formData.data_inicio || null,
        motivo_tratamento: formData.motivo_tratamento || null,
        observacao: formData.observacao || null,
        data_solicitacao: formData.data_solicitacao || null,
        responsavel: formData.responsavel || null,
        status: formData.status || null,
        endereco: formData.endereco || null,
        observacao_visita: formData.observacao_visita || null,
        irradiacao_tipo: formData.irradiacao_tipo || null,
      });

      if (error) throw error;
      await loadPatients();
      setShowAddForm(false);
      setFormData({});
    } catch (error) {
      console.error('Error adding patient:', error);
    }
  };

  const handleUpdate = async (id: string, updates: Partial<Patient>) => {
    try {
      const { error } = await supabase.from('patients').update(updates).eq('id', id);

      if (error) throw error;
      await loadPatients();
      setEditingId(null);
    } catch (error) {
      console.error('Error updating patient:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este paciente?')) return;

    try {
      const { error } = await supabase.from('patients').delete().eq('id', id);

      if (error) throw error;
      await loadPatients();
    } catch (error) {
      console.error('Error deleting patient:', error);
    }
  };

  const handleExport = () => {
    const exportData = patients.map((p) => ({
      Número: p.numero,
      Escala: p.escala,
      Nome: p.nome,
      'Nome Paciente': p.nome_paciente,
      Telefone: p.telefone || '',
      'Data Nascimento': formatDate(p.data_nascimento),
      Situação: p.situacao,
      Alta: p.alta ? 'Sim' : 'Não',
      Faltas: p.faltas,
      Início: formatDate(p.data_inicio),
      Motivo: p.motivo_tratamento || '',
      Observação: p.observacao || '',
      Endereço: p.endereco || '',
    }));
    exportToCSV(exportData, 'base-pacientes');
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
        <h2 className="text-2xl font-bold text-gray-800">Base de Pacientes</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            Adicionar Paciente
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download size={20} />
            Exportar
          </button>
        </div>
      </div>

      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Novo Paciente</h3>
              <button onClick={() => setShowAddForm(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Nome"
                value={formData.nome || ''}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                className="border rounded px-3 py-2"
              />
              <input
                type="text"
                placeholder="Nome Paciente"
                value={formData.nome_paciente || ''}
                onChange={(e) => setFormData({ ...formData, nome_paciente: e.target.value })}
                className="border rounded px-3 py-2"
              />
              <input
                type="text"
                placeholder="Telefone"
                value={formData.telefone || ''}
                onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                className="border rounded px-3 py-2"
              />
              <input
                type="date"
                placeholder="Data Nascimento"
                value={formData.data_nascimento || ''}
                onChange={(e) => setFormData({ ...formData, data_nascimento: e.target.value })}
                className="border rounded px-3 py-2"
              />
              <select
                value={formData.escala || 'Sam1'}
                onChange={(e) => setFormData({ ...formData, escala: e.target.value as Escala })}
                className="border rounded px-3 py-2"
              >
                {escalas.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
              <select
                value={formData.situacao || 'Aguardar'}
                onChange={(e) =>
                  setFormData({ ...formData, situacao: e.target.value as Situacao })
                }
                className="border rounded px-3 py-2"
              >
                {situacoes.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Endereço"
                value={formData.endereco || ''}
                onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                className="border rounded px-3 py-2 col-span-2"
              />
              <textarea
                placeholder="Motivo do Tratamento"
                value={formData.motivo_tratamento || ''}
                onChange={(e) => setFormData({ ...formData, motivo_tratamento: e.target.value })}
                className="border rounded px-3 py-2 col-span-2"
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-100"
              >
                Cancelar
              </button>
              <button
                onClick={handleAdd}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nº</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Escala
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Nome Paciente
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Telefone
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Data Nasc.
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Situação
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Faltas
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {patients.map((patient) => (
              <tr key={patient.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm">{patient.numero}</td>
                <td className="px-4 py-3 text-sm">{patient.escala}</td>
                <td className="px-4 py-3 text-sm">{patient.nome_paciente}</td>
                <td className="px-4 py-3 text-sm">{patient.telefone}</td>
                <td className="px-4 py-3 text-sm">{formatDate(patient.data_nascimento)}</td>
                <td className="px-4 py-3 text-sm">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      patient.situacao === 'Ativa'
                        ? 'bg-green-100 text-green-800'
                        : patient.situacao === 'Aguardar'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {patient.situacao}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm">{patient.faltas}</td>
                <td className="px-4 py-3 text-sm">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingId(patient.id)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(patient.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="text-sm text-gray-600">
        Total de pacientes: <span className="font-semibold">{patients.length}</span>
      </div>
    </div>
  );
}
