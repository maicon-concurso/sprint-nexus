const express = require('express');
const router = express.Router();
const oracleService = require('./services/oracleService');
const { protectedRoute, adminAuth } = require('./middleware/authMiddleware');

// GET /api/users/me
router.get('/me', protectedRoute, async (req, res) => {
  try {
    const sql = 'SELECT ID, NAME, EMAIL, ROLE, AVATAR, JOB_ROLE, INITIALS, COLOR FROM TB_SN_USERS WHERE ID = :userId';
    const result = await oracleService.execute(sql, [req.userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }

    res.json({ status: 'success', data: result.rows[0] });
  } catch (err) {
    console.error('[API] Erro ao buscar dados do usuário:', err);
    res.status(500).json({ error: 'Erro interno ao buscar dados do usuário.' });
  }
});

// PUT /api/users/me
router.put('/me', protectedRoute, async (req, res) => {
  const { name, avatar, jobRole, initials, color } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Nome é obrigatório.' });
  }

  try {
    const sql = `
      UPDATE TB_SN_USERS
      SET NAME = :name, AVATAR = :avatar, JOB_ROLE = :jobRole, INITIALS = :initials, COLOR = :color
      WHERE ID = :userId
    `;
    const binds = {
      name,
      avatar: avatar || null,
      jobRole: jobRole || null,
      initials: initials ? initials.substring(0, 2) : null,
      color: color || null,
      userId: req.userId
    };

    const result = await oracleService.execute(sql, binds);

    if (result.rowsAffected === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }

    res.json({ status: 'success', message: 'Perfil atualizado com sucesso!' });
  } catch (err) {
    console.error('[API] Erro ao atualizar perfil do usuário:', err);
    res.status(500).json({ error: 'Erro interno ao atualizar perfil.' });
  }
});

// GET /api/users - Get all users (Admin only)
router.get('/', protectedRoute, adminAuth, async (req, res) => {
  try {
    const sql = 'SELECT ID, NAME, EMAIL, ROLE, AVATAR, JOB_ROLE, INITIALS, COLOR FROM TB_SN_USERS ORDER BY ID ASC';
    const result = await oracleService.execute(sql);

    res.json({ status: 'success', data: result.rows });
  } catch (err) {
    console.error('[API] Erro ao buscar todos os usuários:', err);
    res.status(500).json({ error: 'Erro interno ao buscar usuários.' });
  }
});

// PUT /api/users/:id/role - Change user role (Admin only)
router.put('/:id/role', protectedRoute, adminAuth, async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!role || (role !== 'user' && role !== 'admin')) {
    return res.status(400).json({ error: 'Função inválida. Deve ser "user" ou "admin".' });
  }

  try {
    const sql = `
      UPDATE TB_SN_USERS
      SET ROLE = :role
      WHERE ID = :id
    `;
    const result = await oracleService.execute(sql, [role, id]);

    if (result.rowsAffected === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }

    res.json({ status: 'success', message: 'Função do usuário atualizada com sucesso!' });
  } catch (err) {
    console.error('[API] Erro ao atualizar função do usuário:', err);
    res.status(500).json({ error: 'Erro interno ao atualizar função do usuário.' });
  }
});

// DELETE /api/users/:id - Delete user (Admin only)
router.delete('/:id', protectedRoute, adminAuth, async (req, res) => {
  const { id } = req.params;

  try {
    const sql = `DELETE FROM TB_SN_USERS WHERE ID = :id`;
    const result = await oracleService.execute(sql, [id]);

    if (result.rowsAffected === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }

    res.json({ status: 'success', message: 'Usuário deletado com sucesso!' });
  } catch (err) {
    console.error('[API] Erro ao deletar usuário:', err);
    res.status(500).json({ error: 'Erro interno ao deletar usuário.' });
  }
});

module.exports = router;
