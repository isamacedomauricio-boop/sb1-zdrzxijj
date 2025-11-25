export type Escala = 'Permanente' | 'Sam1' | 'Sam1*' | 'Sam2' | 'Sam3' | 'Folgas';

export type Situacao =
  | 'Aguardar'
  | 'Ativa'
  | 'Irradiação'
  | 'Irradiação/Encarnado'
  | 'Irradiação/Desencarnado'
  | 'Irradiação/Tratamento'
  | 'Sem Retorno'
  | 'Desencarnado(a)'
  | 'Retirar'
  | 'Novo'
  | 'Permanente';

export type Responsavel = 'Michelle' | 'Beatriz' | 'Ana' | 'Daniele' | 'Marisa';

export interface Patient {
  id: string;
  numero: number;
  nome: string;
  nome_paciente: string;
  telefone: string | null;
  data_nascimento: string | null;
  escala: Escala;
  situacao: Situacao;
  alta: boolean;
  faltas: number;
  data_inicio: string | null;
  motivo_tratamento: string | null;
  observacao: string | null;
  data_solicitacao: string | null;
  responsavel: string | null;
  status: string | null;
  endereco: string | null;
  observacao_visita: string | null;
  irradiacao_tipo: string | null;
  created_at: string;
  updated_at: string;
}

export interface TreatmentDate {
  id: string;
  patient_id: string;
  data_tratamento: string;
  compareceu: boolean;
  atendido: boolean;
  nao_agendado: boolean;
  em_fluxo: boolean;
  observacao: string | null;
  created_at: string;
}

export interface Visit {
  id: string;
  numero: number;
  nome: string;
  telefone: string | null;
  data_solicitacao: string;
  status_pedido: string;
  endereco: string | null;
  quantidade: number;
  observacao: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContactAssignment {
  id: string;
  patient_id: string;
  responsavel: Responsavel;
  data_atribuicao: string;
  status: string;
  observacao: string | null;
  created_at: string;
}

export interface AttendanceStats {
  id: string;
  data: string;
  atendidos: number;
  atendidos_nao_agendados: number;
  faltou: number;
  em_fluxo: number;
  novo: number;
  total_geral: number;
  created_at: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      patients: {
        Row: Patient;
        Insert: Omit<Patient, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Patient, 'id' | 'created_at' | 'updated_at'>>;
      };
      treatment_dates: {
        Row: TreatmentDate;
        Insert: Omit<TreatmentDate, 'id' | 'created_at'>;
        Update: Partial<Omit<TreatmentDate, 'id' | 'created_at'>>;
      };
      visits: {
        Row: Visit;
        Insert: Omit<Visit, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Visit, 'id' | 'created_at' | 'updated_at'>>;
      };
      contact_assignments: {
        Row: ContactAssignment;
        Insert: Omit<ContactAssignment, 'id' | 'created_at'>;
        Update: Partial<Omit<ContactAssignment, 'id' | 'created_at'>>;
      };
      attendance_stats: {
        Row: AttendanceStats;
        Insert: Omit<AttendanceStats, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<AttendanceStats, 'id' | 'created_at' | 'updated_at'>>;
      };
    };
  };
}
