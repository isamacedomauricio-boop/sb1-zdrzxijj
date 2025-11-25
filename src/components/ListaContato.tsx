import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Patient, ContactAssignment, Responsavel } from '../lib/database.types';
import { exportToCSV } from '../lib/utils';
import { Download, Users, UserPlus } from 'lucide-react';

interface PatientWithContact extends Patient {
  assignment?: ContactAssignment;
}

export default function ListaContato() {
  const [patients, setPatients] = useState<PatientWithContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedResponsavel, setSelectedResponsavel] = useState<Responsavel | 'Todos'>('Todos');

  const responsaveis: Responsavel[] = ['Michelle', 'Beatriz', 'Ana', 'Daniele', 'Marisa'];

  useEffect(() => {
    loadPatientsWithContacts();
  }, []);

  const loadPatientsWithContacts = async () => {
    try {
      const { data: patientsData, error: patientsError } = await supabase
        .from('patients')
        .select('*')
        .order('numero', { ascending: true });

      if (patientsError) throw patientsError;

      const { data: contacts, error: contactsError } = await supabase
        .from('contact_assignments')
        .select('*');

      if (contactsError) throw contactsError;

      const combined: PatientWithContact[] = (patientsData || []).map((patient) => ({
        ...patient,
        assignment: contacts?.find((c) => c.patient_id === patient.id),
      }));

      setPatients(combined);
    } catch (error) {
      console.error('Error loading patients with contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const assignContact = async (patientId: string, responsavel: Responsavel) => {
    try {
      const existing = patients.find((p) => p.id === patientId)?.assignment;

      if (existing) {
        await supabase
          .from('contact_assignments')
          .update({ responsavel, status: 'Pendente' })
          .eq('patient_id', patientId);
      } else {
        await supabase.from('contact_assignments').insert({
          patient_id: patientId,
          responsavel,
          data_atribuicao: new Date().toISOString().split('T')[0],
          status: 'Pendente',
          observacao: null,
        });
      }

      await loadPatientsWithContacts();
    } catch (error) {
      console.error('Error assigning contact:', error);
    }
  };

  const distributeEvenly = async () => {
    try {
      const unassigned = patients.filter((p) => !p.assignment);
      if (unassigned.length === 0) {
        alert('Todos os pacientes já possuem atribuições!');
        return;
      }

      let responsavelIndex = 0;
      for (const patient of unassigned) {
        const responsavel = responsaveis[responsavelIndex];
        await supabase.from('contact_assignments').insert({
          patient_id: patient.id,
          responsavel,
          data_atribuicao: new Date().toISOString().split('T')[0],
          status: 'Pendente',
          observacao: null,
        });

        responsavelIndex = (responsavelIndex + 1) % responsaveis.length;
      }

      await loadPatientsWithContacts();
      alert('Distribuição realizada com sucesso!');
    } catch (error) {
      console.error('Error distributing contacts:', error);
    }
  };

  const handleExport = () => {
    const filtered =
      selectedResponsavel === 'Todos'
        ? patients
        : patients.filter((p) => p.assignment?.responsavel === selectedResponsavel);

    const exportData = filtered.map((p) => ({
      Número: p.numero,
      Nome: p.nome_paciente,
      Telefone: p.telefone || '',
      Responsável: p.assignment?.responsavel || 'Não atribuído',
      Status: p.assignment?.status || '',
      Situação: p.situacao,
    }));

    exportToCSV(
      exportData,
      `lista-contato-${selectedResponsavel === 'Todos' ? 'todos' : selectedResponsavel}`
    );
  };

  const getResponsavelStats = () => {
    const stats: Record<Responsavel, number> = {
      Michelle: 0,
      Beatriz: 0,
      Ana: 0,
      Daniele: 0,
      Marisa: 0,
    };

    patients.forEach((p) => {
      if (p.assignment?.responsavel && p.assignment.responsavel in stats) {
        stats[p.assignment.responsavel as Responsavel]++;
      }
    });

    return stats;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Carregando...</div>
      </div>
    );
  }

  const filteredPatients =
    selectedResponsavel === 'Todos'
      ? patients
      : patients.filter((p) => p.assignment?.responsavel === selectedResponsavel);

  const stats = getResponsavelStats();
  const unassignedCount = patients.filter((p) => !p.assignment).length;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Users size={28} className="text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-800">Lista de Contatos</h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={distributeEvenly}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <UserPlus size={20} />
            Distribuir Automaticamente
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

      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {responsaveis.map((resp) => (
          <div key={resp} className="bg-white rounded-lg shadow p-4">
            <div className="text-xs text-gray-600 mb-1">{resp}</div>
            <div className="text-2xl font-bold text-gray-900">{stats[resp]}</div>
          </div>
        ))}
        <div className="bg-red-50 rounded-lg shadow p-4 border border-red-200">
          <div className="text-xs text-red-700 mb-1">Não Atribuídos</div>
          <div className="text-2xl font-bold text-red-900">{unassignedCount}</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center gap-4 mb-6">
          <label className="text-gray-700 font-medium">Filtrar por Responsável:</label>
          <select
            value={selectedResponsavel}
            onChange={(e) => setSelectedResponsavel(e.target.value as Responsavel | 'Todos')}
            className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Todos">Todos</option>
            {responsaveis.map((resp) => (
              <option key={resp} value={resp}>
                {resp}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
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
                  Responsável Atual
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Atribuir Para
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPatients.map((patient) => (
                <tr key={patient.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{patient.numero}</td>
                  <td className="px-4 py-3 text-sm font-medium">{patient.nome_paciente}</td>
                  <td className="px-4 py-3 text-sm">{patient.telefone}</td>
                  <td className="px-4 py-3 text-sm">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        patient.situacao === 'Ativa'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {patient.situacao}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {patient.assignment?.responsavel ? (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                        {patient.assignment.responsavel}
                      </span>
                    ) : (
                      <span className="text-gray-400">Não atribuído</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <select
                      value={patient.assignment?.responsavel || ''}
                      onChange={(e) => assignContact(patient.id, e.target.value as Responsavel)}
                      className="border rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="">Selecionar...</option>
                      {responsaveis.map((resp) => (
                        <option key={resp} value={resp}>
                          {resp}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          Total de pacientes exibidos: <span className="font-semibold">{filteredPatients.length}</span>
        </div>
      </div>
    </div>
  );
}
