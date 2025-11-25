import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Visit } from '../lib/database.types';
import { formatDate, exportToCSV } from '../lib/utils';
import { Download, Plus, Edit2, Trash2, Save, X, MapPin } from 'lucide-react';

export default function Visitas() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<Partial<Visit>>({});
  const [editData, setEditData] = useState<Partial<Visit>>({});

  useEffect(() => {
    loadVisits();
  }, []);

  const loadVisits = async () => {
    try {
      const { data, error } = await supabase
        .from('visits')
        .select('*')
        .order('data_solicitacao', { ascending: false });

      if (error) throw error;
      setVisits(data || []);
    } catch (error) {
      console.error('Error loading visits:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    try {
      const maxNumero = visits.length > 0 ? Math.max(...visits.map((v) => v.numero)) : 0;

      const { error } = await supabase.from('visits').insert({
        numero: maxNumero + 1,
        nome: formData.nome || '',
        telefone: formData.telefone || null,
        data_solicitacao: formData.data_solicitacao || new Date().toISOString().split('T')[0],
        status_pedido: formData.status_pedido || 'Pendente',
        endereco: formData.endereco || null,
        quantidade: formData.quantidade || 1,
        observacao: formData.observacao || null,
      });

      if (error) throw error;
      await loadVisits();
      setShowAddForm(false);
      setFormData({});
    } catch (error) {
      console.error('Error adding visit:', error);
    }
  };

  const handleUpdate = async (id: string) => {
    try {
      const { error } = await supabase.from('visits').update(editData).eq('id', id);

      if (error) throw error;
      await loadVisits();
      setEditingId(null);
      setEditData({});
    } catch (error) {
      console.error('Error updating visit:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta visita?')) return;

    try {
      const { error } = await supabase.from('visits').delete().eq('id', id);

      if (error) throw error;
      await loadVisits();
    } catch (error) {
      console.error('Error deleting visit:', error);
    }
  };

  const handleEdit = (visit: Visit) => {
    setEditingId(visit.id);
    setEditData(visit);
  };

  const handleExport = () => {
    const exportData = visits.map((v) => ({
      Número: v.numero,
      Nome: v.nome,
      Telefone: v.telefone || '',
      'Data Solicitação': formatDate(v.data_solicitacao),
      'Status do Pedido': v.status_pedido,
      Endereço: v.endereco || '',
      Quantidade: v.quantidade,
      Observação: v.observacao || '',
    }));
    exportToCSV(exportData, 'visitas');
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
          <MapPin size={28} className="text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-800">Visitas</h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            Nova Visita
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
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Nova Visita</h3>
              <button onClick={() => setShowAddForm(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Nome</label>
                <input
                  type="text"
                  value={formData.nome || ''}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Telefone</label>
                <input
                  type="text"
                  value={formData.telefone || ''}
                  onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                  className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Data de Solicitação</label>
                <input
                  type="date"
                  value={formData.data_solicitacao || ''}
                  onChange={(e) => setFormData({ ...formData, data_solicitacao: e.target.value })}
                  className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Status do Pedido</label>
                <select
                  value={formData.status_pedido || 'Pendente'}
                  onChange={(e) => setFormData({ ...formData, status_pedido: e.target.value })}
                  className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Pendente">Pendente</option>
                  <option value="Em Andamento">Em Andamento</option>
                  <option value="Concluída">Concluída</option>
                  <option value="Cancelada">Cancelada</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Endereço</label>
                <textarea
                  value={formData.endereco || ''}
                  onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                  className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={2}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Quantidade</label>
                <input
                  type="number"
                  value={formData.quantidade || 1}
                  onChange={(e) =>
                    setFormData({ ...formData, quantidade: parseInt(e.target.value) })
                  }
                  className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="1"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Observação</label>
                <textarea
                  value={formData.observacao || ''}
                  onChange={(e) => setFormData({ ...formData, observacao: e.target.value })}
                  className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>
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
                Nome
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Telefone
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Data Solicitação
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Status do Pedido
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Endereço
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                QTD
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {visits.map((visit) => (
              <tr key={visit.id} className="hover:bg-gray-50">
                {editingId === visit.id ? (
                  <>
                    <td className="px-4 py-3 text-sm">{visit.numero}</td>
                    <td className="px-4 py-3 text-sm">
                      <input
                        type="text"
                        value={editData.nome || ''}
                        onChange={(e) => setEditData({ ...editData, nome: e.target.value })}
                        className="w-full border rounded px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <input
                        type="text"
                        value={editData.telefone || ''}
                        onChange={(e) => setEditData({ ...editData, telefone: e.target.value })}
                        className="w-full border rounded px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <input
                        type="date"
                        value={editData.data_solicitacao || ''}
                        onChange={(e) =>
                          setEditData({ ...editData, data_solicitacao: e.target.value })
                        }
                        className="w-full border rounded px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <select
                        value={editData.status_pedido || ''}
                        onChange={(e) =>
                          setEditData({ ...editData, status_pedido: e.target.value })
                        }
                        className="w-full border rounded px-2 py-1 text-sm"
                      >
                        <option value="Pendente">Pendente</option>
                        <option value="Em Andamento">Em Andamento</option>
                        <option value="Concluída">Concluída</option>
                        <option value="Cancelada">Cancelada</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <input
                        type="text"
                        value={editData.endereco || ''}
                        onChange={(e) => setEditData({ ...editData, endereco: e.target.value })}
                        className="w-full border rounded px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <input
                        type="number"
                        value={editData.quantidade || 1}
                        onChange={(e) =>
                          setEditData({ ...editData, quantidade: parseInt(e.target.value) })
                        }
                        className="w-full border rounded px-2 py-1 text-sm"
                        min="1"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdate(visit.id)}
                          className="text-green-600 hover:text-green-800"
                        >
                          <Save size={16} />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-gray-600 hover:text-gray-800"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3 text-sm">{visit.numero}</td>
                    <td className="px-4 py-3 text-sm font-medium">{visit.nome}</td>
                    <td className="px-4 py-3 text-sm">{visit.telefone}</td>
                    <td className="px-4 py-3 text-sm">{formatDate(visit.data_solicitacao)}</td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          visit.status_pedido === 'Concluída'
                            ? 'bg-green-100 text-green-800'
                            : visit.status_pedido === 'Em Andamento'
                            ? 'bg-blue-100 text-blue-800'
                            : visit.status_pedido === 'Cancelada'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {visit.status_pedido}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">{visit.endereco}</td>
                    <td className="px-4 py-3 text-sm">{visit.quantidade}</td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(visit)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(visit.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="text-sm text-gray-600">
        Total de visitas: <span className="font-semibold">{visits.length}</span>
      </div>
    </div>
  );
}
