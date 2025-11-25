/*
  # Sistema de Gerenciamento de Pacientes - Schema Completo

  ## Descrição
  Sistema completo para gerenciamento de atendimentos e tratamentos de pacientes
  com capacidade para 2000+ registros e geração de relatórios.

  ## Tabelas Criadas
  
  ### 1. patients (Tabela Base Principal)
  - Informações completas dos pacientes
  - Gerenciamento de escalas (Permanente, Sam1, Sam1*, Sam2, Sam3, Folgas)
  - Controle de situação/status do tratamento
  - Datas de tratamento quinzenais
  - Informações de visita e observações
  
  ### 2. treatment_dates
  - Registro de todas as datas de tratamento (quinzenal)
  - Controle de presença/falta
  - Status de atendimento
  
  ### 3. visits
  - Gerenciamento de visitas solicitadas
  - Controle de status do pedido
  - Informações de endereço e quantidade
  
  ### 4. contact_assignments
  - Distribuição de pacientes para contato
  - Responsáveis: Michelle, Beatriz, Ana, Daniele, Marisa
  
  ### 5. attendance_stats
  - Estatísticas diárias de atendimentos
  - Contabilização automática baseada nos atendimentos
  
  ## Segurança
  - RLS habilitado em todas as tabelas
  - Políticas permitem acesso para usuários autenticados
  - Dados protegidos contra acesso não autorizado
*/

-- Tabela principal de pacientes (Aba Base)
CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  numero integer UNIQUE NOT NULL,
  nome text NOT NULL,
  nome_paciente text NOT NULL,
  telefone text,
  data_nascimento date,
  escala text NOT NULL DEFAULT 'Sam1',
  situacao text NOT NULL DEFAULT 'Aguardar',
  alta boolean DEFAULT false,
  faltas integer DEFAULT 0,
  data_inicio date,
  motivo_tratamento text,
  observacao text,
  data_solicitacao date,
  responsavel text,
  status text,
  endereco text,
  observacao_visita text,
  irradiacao_tipo text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT escala_check CHECK (escala IN ('Permanente', 'Sam1', 'Sam1*', 'Sam2', 'Sam3', 'Folgas')),
  CONSTRAINT situacao_check CHECK (situacao IN ('Aguardar', 'Ativa', 'Irradiação', 'Irradiação/Encarnado', 'Irradiação/Desencarnado', 'Irradiação/Tratamento', 'Sem Retorno', 'Desencarnado(a)', 'Retirar', 'Novo', 'Permanente'))
);

CREATE INDEX IF NOT EXISTS idx_patients_numero ON patients(numero);
CREATE INDEX IF NOT EXISTS idx_patients_situacao ON patients(situacao);
CREATE INDEX IF NOT EXISTS idx_patients_data_nascimento ON patients(data_nascimento);
CREATE INDEX IF NOT EXISTS idx_patients_escala ON patients(escala);

-- Tabela de datas de tratamento (quinzenal)
CREATE TABLE IF NOT EXISTS treatment_dates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  data_tratamento date NOT NULL,
  compareceu boolean DEFAULT false,
  atendido boolean DEFAULT false,
  nao_agendado boolean DEFAULT false,
  em_fluxo boolean DEFAULT false,
  observacao text,
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(patient_id, data_tratamento)
);

CREATE INDEX IF NOT EXISTS idx_treatment_dates_patient ON treatment_dates(patient_id);
CREATE INDEX IF NOT EXISTS idx_treatment_dates_data ON treatment_dates(data_tratamento);

-- Tabela de visitas
CREATE TABLE IF NOT EXISTS visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  numero integer UNIQUE NOT NULL,
  nome text NOT NULL,
  telefone text,
  data_solicitacao date NOT NULL,
  status_pedido text DEFAULT 'Pendente',
  endereco text,
  quantidade integer DEFAULT 1,
  observacao text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_visits_data_solicitacao ON visits(data_solicitacao);
CREATE INDEX IF NOT EXISTS idx_visits_status ON visits(status_pedido);

-- Tabela de distribuição de contatos
CREATE TABLE IF NOT EXISTS contact_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  responsavel text NOT NULL,
  data_atribuicao date DEFAULT CURRENT_DATE,
  status text DEFAULT 'Pendente',
  observacao text,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT responsavel_check CHECK (responsavel IN ('Michelle', 'Beatriz', 'Ana', 'Daniele', 'Marisa'))
);

CREATE INDEX IF NOT EXISTS idx_contact_assignments_patient ON contact_assignments(patient_id);
CREATE INDEX IF NOT EXISTS idx_contact_assignments_responsavel ON contact_assignments(responsavel);

-- Tabela de estatísticas de atendimentos
CREATE TABLE IF NOT EXISTS attendance_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  data date UNIQUE NOT NULL,
  atendidos integer DEFAULT 0,
  atendidos_nao_agendados integer DEFAULT 0,
  faltou integer DEFAULT 0,
  em_fluxo integer DEFAULT 0,
  novo integer DEFAULT 0,
  total_geral integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_attendance_stats_data ON attendance_stats(data);

-- Habilitar RLS em todas as tabelas
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE treatment_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_stats ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para patients
CREATE POLICY "Usuários autenticados podem visualizar pacientes"
  ON patients FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Usuários autenticados podem inserir pacientes"
  ON patients FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem atualizar pacientes"
  ON patients FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem deletar pacientes"
  ON patients FOR DELETE
  TO authenticated
  USING (true);

-- Políticas RLS para treatment_dates
CREATE POLICY "Usuários autenticados podem visualizar datas de tratamento"
  ON treatment_dates FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Usuários autenticados podem inserir datas de tratamento"
  ON treatment_dates FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem atualizar datas de tratamento"
  ON treatment_dates FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem deletar datas de tratamento"
  ON treatment_dates FOR DELETE
  TO authenticated
  USING (true);

-- Políticas RLS para visits
CREATE POLICY "Usuários autenticados podem visualizar visitas"
  ON visits FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Usuários autenticados podem inserir visitas"
  ON visits FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem atualizar visitas"
  ON visits FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem deletar visitas"
  ON visits FOR DELETE
  TO authenticated
  USING (true);

-- Políticas RLS para contact_assignments
CREATE POLICY "Usuários autenticados podem visualizar atribuições"
  ON contact_assignments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Usuários autenticados podem inserir atribuições"
  ON contact_assignments FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem atualizar atribuições"
  ON contact_assignments FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem deletar atribuições"
  ON contact_assignments FOR DELETE
  TO authenticated
  USING (true);

-- Políticas RLS para attendance_stats
CREATE POLICY "Usuários autenticados podem visualizar estatísticas"
  ON attendance_stats FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Usuários autenticados podem inserir estatísticas"
  ON attendance_stats FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem atualizar estatísticas"
  ON attendance_stats FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem deletar estatísticas"
  ON attendance_stats FOR DELETE
  TO authenticated
  USING (true);

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para atualizar updated_at
CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON patients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_visits_updated_at BEFORE UPDATE ON visits
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_attendance_stats_updated_at BEFORE UPDATE ON attendance_stats
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();