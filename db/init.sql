CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO products (name, price)
SELECT 'Teclado', 120.00
WHERE NOT EXISTS (
    SELECT 1 FROM products WHERE name = 'Teclado'
);

INSERT INTO products (name, price)
SELECT 'Mouse', 65.90
WHERE NOT EXISTS (
    SELECT 1 FROM products WHERE name = 'Mouse'
);

-- ==========================================
-- TABELA DO ROTABUS: LEADS DA LISTA DE ESPERA (WAITLIST)
-- ==========================================
CREATE TABLE IF NOT EXISTS waitlist_leads (
    id SERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    platform VARCHAR(20) NOT NULL DEFAULT 'ios',
    city VARCHAR(120) DEFAULT 'Uberaba - MG',
    status VARCHAR(30) NOT NULL DEFAULT 'pendente',
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO waitlist_leads (name, email, platform, city, status, notes)
VALUES 
  ('Lucas Silva', 'lucas.silva@exemplo.com', 'ios', 'Uberaba - MG', 'beta_ativo', 'Usuário frequente do Terminal Beija-Flor'),
  ('Mariana Costa', 'mariana.costa@exemplo.com', 'android', 'Uberaba - MG', 'convidado', 'Interesse na Linha 100'),
  ('Carlos Eduardo', 'carlos.edu@exemplo.com', 'ios', 'Uberaba - MG', 'pendente', 'Interessado no rastreamento em tempo real')
ON CONFLICT (email) DO NOTHING;

