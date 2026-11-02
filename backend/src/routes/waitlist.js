const express = require('express');
const pool = require('../db');

const router = express.Router();

// Armazenamento em memória de contingência (caso o banco Postgres ainda não esteja rodando)
let inMemoryLeads = [
  {
    id: 1,
    name: 'Lucas Silva',
    email: 'lucas.silva@exemplo.com',
    platform: 'ios',
    city: 'Uberaba - MG',
    status: 'beta_ativo',
    notes: 'Usuário frequente do Terminal Beija-Flor',
    created_at: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    id: 2,
    name: 'Mariana Costa',
    email: 'mariana.costa@exemplo.com',
    platform: 'android',
    city: 'Uberaba - MG',
    status: 'convidado',
    notes: 'Interesse na Linha 100',
    created_at: new Date(Date.now() - 3600000 * 12).toISOString()
  },
  {
    id: 3,
    name: 'Carlos Eduardo',
    email: 'carlos.edu@exemplo.com',
    platform: 'ios',
    city: 'Uberaba - MG',
    status: 'pendente',
    notes: 'Interessado no rastreamento em tempo real',
    created_at: new Date().toISOString()
  }
];
let nextMemoryId = 4;

// Função auxiliar para testar se o Postgres está acessível
async function executeQuery(queryText, params = []) {
  try {
    return await pool.query(queryText, params);
  } catch (err) {
    console.warn('[Postgres Warning] Banco indisponível ou tabela ainda não criada. Usando fallback em memória.', err.message);
    return null;
  }
}

// GET /api/waitlist - Listar todos os inscritos
router.get('/', async (req, res, next) => {
  try {
    const { platform, status, q } = req.query;

    const dbResult = await executeQuery(`
      SELECT id, name, email, platform, city, status, notes, created_at
      FROM waitlist_leads
      ORDER BY id DESC
    `);

    if (dbResult) {
      let rows = dbResult.rows;
      if (platform) rows = rows.filter(r => r.platform === platform);
      if (status) rows = rows.filter(r => r.status === status);
      if (q) {
        const queryLower = q.toLowerCase();
        rows = rows.filter(r => 
          r.name.toLowerCase().includes(queryLower) || 
          r.email.toLowerCase().includes(queryLower) ||
          (r.city && r.city.toLowerCase().includes(queryLower))
        );
      }
      return res.json(rows);
    }

    // Fallback em memória
    let items = [...inMemoryLeads].sort((a, b) => b.id - a.id);
    if (platform) items = items.filter(r => r.platform === platform);
    if (status) items = items.filter(r => r.status === status);
    if (q) {
      const queryLower = q.toLowerCase();
      items = items.filter(r => 
        r.name.toLowerCase().includes(queryLower) || 
        r.email.toLowerCase().includes(queryLower) ||
        (r.city && r.city.toLowerCase().includes(queryLower))
      );
    }
    return res.json(items);
  } catch (error) {
    next(error);
  }
});

// GET /api/waitlist/:id - Obter um inscrito específico
router.get('/:id', async (req, res, next) => {
  const id = Number(req.params.id);
  try {
    const dbResult = await executeQuery(
      `SELECT id, name, email, platform, city, status, notes, created_at FROM waitlist_leads WHERE id = $1`,
      [id]
    );

    if (dbResult) {
      if (dbResult.rows.length === 0) {
        return res.status(404).json({ message: 'Inscrito não encontrado.' });
      }
      return res.json(dbResult.rows[0]);
    }

    const lead = inMemoryLeads.find(l => l.id === id);
    if (!lead) {
      return res.status(404).json({ message: 'Inscrito não encontrado.' });
    }
    return res.json(lead);
  } catch (error) {
    next(error);
  }
});

// POST /api/waitlist - Cadastrar novo lead
router.post('/', async (req, res, next) => {
  const name = String(req.body.name || '').trim() || 'Usuário RotaBus';
  const email = String(req.body.email || '').trim().toLowerCase();
  const platform = String(req.body.platform || 'ios').trim().toLowerCase();
  const city = String(req.body.city || 'Uberaba - MG').trim();
  const notes = String(req.body.notes || '').trim();

  // Validação simples de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ message: 'Por favor, informe um endereço de e-mail válido.' });
  }

  const validPlatforms = ['ios', 'android', 'ambos'];
  const safePlatform = validPlatforms.includes(platform) ? platform : 'ios';

  try {
    const dbResult = await executeQuery(
      `INSERT INTO waitlist_leads (name, email, platform, city, status, notes)
       VALUES ($1, $2, $3, $4, 'pendente', $5)
       RETURNING id, name, email, platform, city, status, notes, created_at`,
      [name, email, safePlatform, city, notes]
    );

    if (dbResult) {
      return res.status(201).json({
        message: 'Inscrição na lista de espera realizada com sucesso!',
        lead: dbResult.rows[0]
      });
    }

    // Fallback em memória
    const exists = inMemoryLeads.some(l => l.email === email);
    if (exists) {
      return res.status(409).json({ message: 'Este e-mail já está cadastrado na lista de espera.' });
    }

    const newLead = {
      id: nextMemoryId++,
      name,
      email,
      platform: safePlatform,
      city,
      status: 'pendente',
      notes,
      created_at: new Date().toISOString()
    };
    inMemoryLeads.push(newLead);

    return res.status(201).json({
      message: 'Inscrição na lista de espera realizada com sucesso!',
      lead: newLead
    });
  } catch (error) {
    if (error.code === '23505') { // Postgres unique_violation
      return res.status(409).json({ message: 'Este e-mail já está cadastrado na lista de espera.' });
    }
    next(error);
  }
});

// PUT /api/waitlist/:id - Atualizar status, dados ou notas do lead (Update do CRUD)
router.put('/:id', async (req, res, next) => {
  const id = Number(req.params.id);
  const name = req.body.name ? String(req.body.name).trim() : null;
  const platform = req.body.platform ? String(req.body.platform).trim().toLowerCase() : null;
  const status = req.body.status ? String(req.body.status).trim().toLowerCase() : null;
  const notes = req.body.notes !== undefined ? String(req.body.notes).trim() : null;
  const city = req.body.city ? String(req.body.city).trim() : null;

  try {
    const dbResult = await executeQuery(
      `UPDATE waitlist_leads
       SET name = COALESCE($1, name),
           platform = COALESCE($2, platform),
           status = COALESCE($3, status),
           notes = COALESCE($4, notes),
           city = COALESCE($5, city)
       WHERE id = $6
       RETURNING id, name, email, platform, city, status, notes, created_at`,
      [name, platform, status, notes, city, id]
    );

    if (dbResult) {
      if (dbResult.rows.length === 0) {
        return res.status(404).json({ message: 'Inscrito não encontrado.' });
      }
      return res.json({ message: 'Lead atualizado com sucesso.', lead: dbResult.rows[0] });
    }

    // Fallback em memória
    const leadIndex = inMemoryLeads.findIndex(l => l.id === id);
    if (leadIndex === -1) {
      return res.status(404).json({ message: 'Inscrito não encontrado.' });
    }

    const current = inMemoryLeads[leadIndex];
    inMemoryLeads[leadIndex] = {
      ...current,
      name: name ?? current.name,
      platform: platform ?? current.platform,
      status: status ?? current.status,
      notes: notes ?? current.notes,
      city: city ?? current.city
    };

    return res.json({ message: 'Lead atualizado com sucesso.', lead: inMemoryLeads[leadIndex] });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/waitlist/:id - Excluir lead (Delete do CRUD)
router.delete('/:id', async (req, res, next) => {
  const id = Number(req.params.id);
  try {
    const dbResult = await executeQuery(
      `DELETE FROM waitlist_leads WHERE id = $1 RETURNING id`,
      [id]
    );

    if (dbResult) {
      if (dbResult.rows.length === 0) {
        return res.status(404).json({ message: 'Inscrito não encontrado.' });
      }
      return res.json({ message: 'Inscrito removido com sucesso.' });
    }

    // Fallback em memória
    const leadIndex = inMemoryLeads.findIndex(l => l.id === id);
    if (leadIndex === -1) {
      return res.status(404).json({ message: 'Inscrito não encontrado.' });
    }
    inMemoryLeads.splice(leadIndex, 1);
    return res.json({ message: 'Inscrito removido com sucesso.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
