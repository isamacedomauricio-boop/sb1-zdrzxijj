import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Patient, TreatmentDate } from '../lib/database.types';
import { formatDate, getNextTreatmentDate, exportToCSV } from '../lib/utils';
import { Download, Calendar } from 'lucide-react';

interface PatientWithTreatment extends Patient {
  treatment?: TreatmentDate;
}

export default function ListaHerman() {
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

  const scheduleNextAppointment = async (patientId: string, nextDate: string) => {
    try {
      const { error } = await supabase.from('treatment_dates').insert({
        patient_id: patientId,
        data_tratamento: nextDate,
        compareceu: false,
        atendido: false,
        nao_agendado: false,
        em_fluxo: false,
        observacao: null,
      });

      if (error) {
        if (error.code === '23505') {
          alert('Este paciente já possui um agendamento para esta data.');
        } else {
          throw error;
        }
      } else {
        alert(`Próximo atendimento agendado para ${new Date(nextDate).toLocaleDateString('pt-BR')}`);
      }
    } catch (error) {
      console.error('Error scheduling appointment:', error);
    }
  };

  const handleScheduleNext = (patientId: string) => {
    const nextDate = getNextTreatmentDate(new Date(selectedDate));
    scheduleNextAppointment(patientId, nextDate.toISOString().split('T')[0]);
  };

  const handleCustomSchedule = (patientId: string) => {
    const dateInput = prompt('Digite a data do próximo atendimento (AAAA-MM-DD):');
    if (dateInput && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
      scheduleNextAppointment(patientId, dateInput);
    } else if (dateInput) {
      alert('Data inválida. Use o formato AAAA-MM-DD');
    }
  };

  const handleExport = () => {
    const exportData = patients.map((p) => ({
      Número: p.numero,
      Nome: p.nome_paciente,
      Telefone: p.telefone || '',
      'Data Atual': formatDate(selectedDate),
      'Próxima Data': formatDate(
        getNextTreatmentDate(new Date(selectedDate)).toISOString().split('T')[0]
      ),
      Situação: p.situacao,
    }));
    exportToCSV(exportData, `lista-herman-${selectedDate}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Carregando...</div>
      </div>
    );
  }

  const nextAppointmentDate = getNextTreatmentDate(new Date(selectedDate));

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Calendar size={28} className="text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-800">Lista Herman</h2>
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
          <label className="text-gray-700 font-medium">Selecionar Data do Tratamento:</label>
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
            <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-sm text-blue-800">
                <strong>Próxima data automática (15 dias):</strong>{' '}
                {nextAppointmentDate.toLocaleDateString('pt-BR')}
              </div>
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
                      Escala
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Situação
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Agendar Próximo
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {patients.map((patient) => (
                    <tr key={patient.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">{patient.numero}</td>
                      <td className="px-4 py-3 text-sm font-medium">{patient.nome_paciente}</td>
                      <td className="px-4 py-3 text-sm">{patient.telefone}</td>
                      <td className="px-4 py-3 text-sm">{patient.escala}</td>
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
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleScheduleNext(patient.id)}
                            className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                          >
                            +15 dias
                          </button>
                          <button
                            onClick={() => handleCustomSchedule(patient.id)}
                            className="px-3 py-1 bg-gray-600 text-white text-xs rounded hover:bg-gray-700"
                          >
                            Data Customizada
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 text-sm text-gray-600">
              Total de pacientes: <span className="font-semibold">{patients.length}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
