-- ==============================================
-- SCHÉMA DE BASE DE DONNÉES LUXDEV
-- ==============================================

-- Active les extensions nécessaires
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================
-- TABLE: users
-- ==============================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL, -- En production, utilisez bcrypt ou similaire
  role TEXT NOT NULL CHECK (role IN ('super-admin', 'admin', 'client')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- ==============================================
-- TABLE: projects
-- ==============================================
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  client_id UUID REFERENCES users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'on-hold')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_projects_client ON projects(client_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);

-- ==============================================
-- TABLE: project_admins (relation many-to-many)
-- ==============================================
CREATE TABLE IF NOT EXISTS project_admins (
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  admin_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (project_id, admin_id)
);

-- Index
CREATE INDEX IF NOT EXISTS idx_project_admins_project ON project_admins(project_id);
CREATE INDEX IF NOT EXISTS idx_project_admins_admin ON project_admins(admin_id);

-- ==============================================
-- TABLE: deliverables
-- ==============================================
CREATE TABLE IF NOT EXISTS deliverables (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  format TEXT NOT NULL,
  deadline TIMESTAMP WITH TIME ZONE NOT NULL,
  admin_id UUID REFERENCES users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'on-time', 'late')),
  upload_date TIMESTAMP WITH TIME ZONE,
  file_name TEXT,
  file_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_deliverables_project ON deliverables(project_id);
CREATE INDEX IF NOT EXISTS idx_deliverables_status ON deliverables(status);
CREATE INDEX IF NOT EXISTS idx_deliverables_deadline ON deliverables(deadline);

-- ==============================================
-- TRIGGERS pour updated_at automatique
-- ==============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deliverables_updated_at
  BEFORE UPDATE ON deliverables
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ==============================================
-- DONNÉES DE TEST
-- ==============================================

-- Insérer des utilisateurs de test
INSERT INTO users (id, name, email, password, role) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Marie Dubois', 'superadmin@luxdev.lu', 'password123', 'super-admin'),
  ('22222222-2222-2222-2222-222222222222', 'Sophie Martin', 'admin@luxdev.lu', 'password123', 'admin'),
  ('33333333-3333-3333-3333-333333333333', 'Jean Dupont', 'client@acme-corp.com', 'password123', 'client'),
  ('44444444-4444-4444-4444-444444444444', 'Pierre Leroux', 'admin2@luxdev.lu', 'password123', 'admin'),
  ('55555555-5555-5555-5555-555555555555', 'Anne Bernard', 'client2@tech-solutions.com', 'password123', 'client')
ON CONFLICT (email) DO NOTHING;

-- Insérer des projets de test
INSERT INTO projects (id, name, description, start_date, end_date, client_id, status) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Refonte Site Web', 'Modernisation complète du site web corporate', '2024-01-15', '2024-06-30', '33333333-3333-3333-3333-333333333333', 'active'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Application Mobile', 'Développement d''une application mobile iOS et Android', '2024-02-01', '2024-08-31', '55555555-5555-5555-5555-555555555555', 'active'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Migration Cloud', 'Migration infrastructure vers le cloud', '2023-10-01', '2024-01-31', '33333333-3333-3333-3333-333333333333', 'completed')
ON CONFLICT (id) DO NOTHING;

-- Assigner des admins aux projets
INSERT INTO project_admins (project_id, admin_id) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '44444444-4444-4444-4444-444444444444'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '44444444-4444-4444-4444-444444444444')
ON CONFLICT DO NOTHING;

-- Insérer des livrables de test
INSERT INTO deliverables (id, project_id, name, description, format, deadline, admin_id, status, upload_date, file_name) VALUES
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Maquettes Desktop', 'Designs Figma pour version desktop', 'Figma', '2024-02-15 23:59:59', '22222222-2222-2222-2222-222222222222', 'on-time', '2024-02-14 15:30:00', 'maquettes-desktop-v2.fig'),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Charte Graphique', 'Document PDF de la charte', 'PDF', '2024-03-01 23:59:59', '22222222-2222-2222-2222-222222222222', 'late', '2024-03-05 10:20:00', 'charte-graphique-final.pdf'),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Contenus Textuels', 'Fichiers Word avec textes du site', 'DOCX', '2024-03-20 23:59:59', '22222222-2222-2222-2222-222222222222', 'pending', NULL, NULL),
  ('10101010-1010-1010-1010-101010101010', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Assets Logo', 'Logos en PNG et SVG', 'ZIP', '2024-03-10 23:59:59', '22222222-2222-2222-2222-222222222222', 'pending', NULL, NULL),
  ('11111111-1111-1111-1111-222222222222', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Documentation API', 'Spécifications API REST', 'PDF', '2024-04-01 23:59:59', '44444444-4444-4444-4444-444444444444', 'pending', NULL, NULL)
ON CONFLICT (id) DO NOTHING;

-- ==============================================
-- RLS (Row Level Security) - Optionnel
-- ==============================================

-- Active RLS sur les tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE deliverables ENABLE ROW LEVEL SECURITY;

-- Politiques pour les super-admins (accès total)
CREATE POLICY "Super admins can do everything on users"
  ON users FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'super-admin'
    )
  );

CREATE POLICY "Super admins can do everything on projects"
  ON projects FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'super-admin'
    )
  );

-- Politiques pour les admins
CREATE POLICY "Admins can view their projects"
  ON projects FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM project_admins
      WHERE project_admins.project_id = projects.id
      AND project_admins.admin_id = auth.uid()
    )
  );

-- Politiques pour les clients
CREATE POLICY "Clients can view their projects"
  ON projects FOR SELECT
  TO authenticated
  USING (client_id = auth.uid());

-- Politiques pour les deliverables
CREATE POLICY "Users can view deliverables of their projects"
  ON deliverables FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects p
      LEFT JOIN project_admins pa ON p.id = pa.project_id
      WHERE p.id = deliverables.project_id
      AND (
        p.client_id = auth.uid()
        OR pa.admin_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM users
          WHERE users.id = auth.uid()
          AND users.role = 'super-admin'
        )
      )
    )
  );

-- ==============================================
-- FONCTIONS UTILES
-- ==============================================

-- Fonction pour obtenir les statistiques d'un projet
CREATE OR REPLACE FUNCTION get_project_stats(p_project_id UUID)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_deliverables', COUNT(*),
    'pending', COUNT(*) FILTER (WHERE status = 'pending'),
    'on_time', COUNT(*) FILTER (WHERE status = 'on-time'),
    'late', COUNT(*) FILTER (WHERE status = 'late'),
    'completion_rate', 
      CASE 
        WHEN COUNT(*) > 0 THEN 
          ROUND((COUNT(*) FILTER (WHERE status IN ('on-time', 'late'))::NUMERIC / COUNT(*)) * 100, 2)
        ELSE 0
      END
  )
  INTO result
  FROM deliverables
  WHERE project_id = p_project_id;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Fonction pour obtenir les livrables à échéance proche
CREATE OR REPLACE FUNCTION get_upcoming_deadlines(days_ahead INT DEFAULT 7)
RETURNS TABLE (
  deliverable_id UUID,
  deliverable_name TEXT,
  project_name TEXT,
  deadline TIMESTAMP WITH TIME ZONE,
  days_remaining INT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    d.id,
    d.name,
    p.name,
    d.deadline,
    EXTRACT(DAY FROM (d.deadline - NOW()))::INT
  FROM deliverables d
  JOIN projects p ON d.project_id = p.id
  WHERE d.status = 'pending'
    AND d.deadline BETWEEN NOW() AND NOW() + (days_ahead || ' days')::INTERVAL
  ORDER BY d.deadline ASC;
END;
$$ LANGUAGE plpgsql;
