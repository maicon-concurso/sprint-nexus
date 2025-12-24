const express = require('express');
const router = express.Router();
const roomService = require('./services/roomService');
const { protectedRoute } = require('./middleware/authMiddleware');

router.post('/rooms', protectedRoute, async (req, res) => {
  const { ceremonyId } = req.body;
  
  // Quick fix to allow instant meetings
  if (ceremonyId === null) {
    try {
      const roomId = await roomService.createRoom(null);
      return res.status(201).json({ status: 'success', roomId });
    } catch (err) {
      console.error('[API] Erro ao criar sala instantânea:', err);
      return res.status(500).json({ error: 'Erro interno ao criar sala.' });
    }
  }

  if (!ceremonyId) {
    return res.status(400).json({ error: 'ceremonyId é obrigatório' });
  }
  try {
    const roomId = await roomService.createRoom(ceremonyId);
    res.status(201).json({ status: 'success', roomId });
  } catch (err) {
    console.error('[API] Erro ao criar sala:', err);
    res.status(500).json({ error: 'Erro interno ao criar sala.' });
  }
});

router.get('/rooms/:roomId', protectedRoute, async (req, res) => {
  const { roomId } = req.params;
  try {
    const room = await roomService.getRoomById(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Sala não encontrada.' });
    }
    res.json({ status: 'success', data: room });
  } catch (err) {
    console.error(`[API] Erro ao buscar sala ${roomId}:`, err);
    res.status(500).json({ error: 'Erro interno ao buscar sala.' });
  }
});

router.get('/rooms/:roomId/details', protectedRoute, async (req, res) => {
    const { roomId } = req.params;
    try {
        const details = await roomService.getRoomDetails(roomId);
        if (!details) {
            return res.status(404).json({ error: 'Detalhes da sala não encontrados.' });
        }
        res.json({ status: 'success', data: details });
    } catch (err) {
        console.error(`[API] Erro ao buscar detalhes da sala ${roomId}:`, err);
        res.status(500).json({ error: 'Erro interno ao buscar detalhes da sala.' });
    }
});

router.get('/ceremonies/:ceremonyId/room', protectedRoute, async (req, res) => {
  const { ceremonyId } = req.params;
  console.log(`[API] Received request for room ID by ceremony ID: ${ceremonyId}`);
  try {
    const roomId = await roomService.getRoomIdByCeremonyId(ceremonyId);
    console.log(`[API] Room ID found for ceremony ${ceremonyId}: ${roomId}`);
    if (!roomId) {
      console.warn(`[API] No room found for ceremony ID: ${ceremonyId}`);
      return res.status(404).json({ error: 'Sala não encontrada para esta cerimônia.' });
    }
    res.json({ status: 'success', roomId });
  } catch (err) {
    console.error(`[API] Erro ao buscar ID da sala pela cerimônia ${ceremonyId}:`, err);
    res.status(500).json({ error: 'Erro interno ao buscar ID da sala.' });
  }
});

module.exports = router;
