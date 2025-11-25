import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Patient, TreatmentDate } from '../lib/database.types';
import { formatDate, exportToCSV } from '../lib/utils';
import { Download, Calendar, CheckCircle } from 'lucide-react';

interface PatientWithTreatment extends Patient {
  treatment?: TreatmentDate;
}

export default function ListaPorta() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [patients, setPatients] = useState<PatientWithTreatment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadScheduledPatients();
  }, [selectedDate]);

  const loadScheduledPatients = async () => {
    try {
      const { data: treatments, error: treatmentError } = await supabase
        .from('treatment_dates')
        .select('*')
        .eq('data_tratamento', selectedDate);

      if (treatmentError) throw treatmentError;

      const patientIds = (treatments || []).map((t) => t.patient_id);

      if (patientIds.length === 0) {
        setPatients([]);
        setLoading(false);
        return;
      }

      const { data: patientsData, error: patientsError } = await supabase
        .from('patients')
        .select('*')
        .in('id', patientIds)
        .order('numero', { ascending: true });

      if (patientsError) throw patientsError;

      const combinedData: PatientWithTreatment[] = (patientsData || []).map((patient) => ({
        ...patient,
        treatment: treatments?.find((t) => t.patient_id === patient.id),
      }));

      setPatients(combinedData);
    } catch (error) {
      console.error('Error loading scheduled patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAttendance = async (patientId: string, attended: boolean) => {
    try {
      const { error } = await supabase
        .from('treatment_dates')
        .update({
          compareceu: attended,
          atendido: attended,
        })
        .eq('patient_id', patientId)
        .eq('data_tratamento', selectedDate);

      if (error) throw error;

      if (!attended) {
        const patient = patients.find((p) => p.id === patientId);
        if (patient) {
          await supabase
            .from('patients')
            .update({ faltas: (patient.faltas || 0) + 1 })
            .eq('id', patientId);
        }
      }

      await loadScheduledPatients();
    } catch (error) {
      console.error('Error marking attendance:', error);
    }
  };

  const handleExport = () => {
    const exportData = patients.map((p) => ({
      Número: p.numero,
      Escala: p.escala,
      Nome: p.nome_paciente,
      Telefone: p.telefone || '',
      Situação: p.situacao,
      Compareceu: p.treatment?.compareceu ? 'Sim' : 'Não',
    }));
    exportToCSV(exportData, `lista-porta-${selectedDate}`);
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
          <Calendar size={28} className="text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-800">Lista Porta</h2>
        </div>
        {patients.length > 0 && (
          <button
            onClick={handleExport}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download size={20} />
            Exportar
          </button>
        )}
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center gap-4 mb-6">
          <label className="text-gray-700 font-medium">Selecionar Data do Atendimento:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {patients.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Nenhum paciente agendado para {new Date(selectedDate).toLocaleDateString('pt-BR')}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Nº
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Escala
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
                      Presença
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
                        {patient.treatment?.compareceu ? (
                          <span className="flex items-center gap-1 text-green-600">
                            <CheckCircle size={16} />
                            Presente
                          </span>
                        ) : (
                          <span className="text-gray-400">Não marcado</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleMarkAttendance(patient.id, true)}
                            className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                          >
                            Presente
                          </button>
                          <button
                            onClick={() => handleMarkAttendance(patient.id, false)}
                            className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
                          >
                            Faltou
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 text-sm text-gray-600">
              Total de pacientes agendados: <span className="font-semibold">{patients.length}</span>
              <br />
              Presentes:{' '}
              <span className="font-semibold text-green-600">
                {patients.filter((p) => p.treatment?.compareceu).length}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
