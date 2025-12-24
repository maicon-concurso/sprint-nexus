const express = require('express');
const router = express.Router();
const oracledb = require('oracledb');
const oracleService = require('./services/oracleService');
const authService = require('./services/authService');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, jobRole, avatar, initials, color } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios.' });
  }

  try {
    const hashedPassword = await authService.hashPassword(password);

    const sql = `
      INSERT INTO TB_SN_USERS (NAME, EMAIL, PASSWORD, ROLE, JOB_ROLE, AVATAR, INITIALS, COLOR)
      VALUES (:name, :email, :password, :role, :jobRole, :avatar, :initials, :color)
      RETURNING ID INTO :id
    `;
    const binds = {
      name,
      email,
      password: hashedPassword,
      role: 'user',
      jobRole: jobRole || null,
      avatar: avatar || null,
      initials: initials ? initials.substring(0, 2) : null,
      color: color || null,
      id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
    };

    const result = await oracleService.execute(sql, binds);
    const newId = result.outBinds.id[0];

    const token = authService.generateToken(newId, 'user');
    res.status(201).json({ token });

  } catch (err) {
    if (err.errorNum === 1) { // ORA-00001: unique constraint violated
      return res.status(409).json({ error: 'E-mail já cadastrado.' });
    }
    console.error('[API] Erro ao registrar usuário:', err);
    res.status(500).json({ error: 'Erro interno ao registrar usuário.' });
  }
});

// POST /api/auth/register-admin
router.post('/register-admin', async (req, res) => {
  const { name, email, password, jobRole, avatar, initials, color, adminKey } = req.body;

  if (adminKey !== process.env.ADMIN_CREATION_KEY) {
    return res.status(403).json({ error: 'Chave de criação de admin inválida.' });
  }

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios.' });
  }

  try {
    const hashedPassword = await authService.hashPassword(password);

    const sql = `
      INSERT INTO TB_SN_USERS (NAME, EMAIL, PASSWORD, ROLE, JOB_ROLE, AVATAR, INITIALS, COLOR)
      VALUES (:name, :email, :password, :role, :jobRole, :avatar, :initials, :color)
      RETURNING ID INTO :id
    `;
    const binds = {
      name,
      email,
      password: hashedPassword,
      role: 'admin',
      jobRole: jobRole || null,
      avatar: avatar || null,
      initials: initials ? initials.substring(0, 2) : null,
      color: color || null,
      id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
    };

    const result = await oracleService.execute(sql, binds);
    const newId = result.outBinds.id[0];

    const token = authService.generateToken(newId, 'admin');
    res.status(201).json({ token });

  } catch (err) {
    if (err.errorNum === 1) { // ORA-00001: unique constraint violated
      return res.status(409).json({ error: 'E-mail já cadastrado.' });
    }
    console.error('[API] Erro ao registrar usuário admin:', err);
    res.status(500).json({ error: 'Erro interno ao registrar usuário admin.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
  }

  try {
    const sql = 'SELECT ID, PASSWORD, ROLE FROM TB_SN_USERS WHERE EMAIL = :email';
    const result = await oracleService.execute(sql, [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciais inválidas.' });
    }

    const user = result.rows[0];
    const isMatch = await authService.comparePassword(password, user.PASSWORD);

    if (!isMatch) {
      return res.status(401).json({ error: 'Credenciais inválidas.' });
    }

    const token = authService.generateToken(user.ID, user.ROLE);
    res.json({ token });

  } catch (err) {
    console.error('[API] Erro ao fazer login:', err);
    res.status(500).json({ error: 'Erro interno ao fazer login.' });
  }
});

module.exports = router;
