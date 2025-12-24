require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const oracledb = require('oracledb');
const oracleService = require('./services/oracleService');
const roomService = require('./services/roomService');
const authService = require('./services/authService');
const authRouter = require('./auth');
const usersRouter = require('./users');
const ceremoniesRouter = require('./ceremonies');
const ceremonyService = require('./services/ceremonyService');
const { protectedRoute, adminAuth } = require('./middleware/authMiddleware');

const roomsRouter = require('./rooms');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api', ceremoniesRouter);
app.use('/api', roomsRouter);

const server = http.createServer(app);


const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    methods: ['GET', 'POST'],
  },
});

// In-memory store for Daily Scrum states and general timers
const dailyScrumStates = {};
const timers = {}; // Stores { roomId: { intervalId, duration, currentValue } }

// --- SOCKET.IO ---
io.use((socket, next) => {
  const token = socket.handshake.query.token;
  if (token) {
    const decoded = authService.verifyToken(token);
    if (decoded) {
      socket.userId = decoded.userId;
      return next();
    }
  }
  next(new Error('Authentication error'));
});

io.on('connection', (socket) => {
  console.log(`[Socket.io] User connected: ${socket.id}, userId: ${socket.userId}`);

  socket.on('join_room', async ({ roomId, camOn, micOn }) => {
    try {
      await roomService.joinRoom(roomId, socket.userId, socket.id, camOn, micOn);
      socket.join(roomId);

      if (dailyScrumStates[roomId]) {
        io.to(roomId).emit('daily_state_update', dailyScrumStates[roomId]);
      }
      
      // If a timer is active for this room, send its current state
      if (timers[roomId]) {
        io.to(roomId).emit('timer_update', timers[roomId].currentValue);
      }

      const participants = await roomService.getRoomParticipants(roomId);
      io.to(roomId).emit('room_state', { participants });
    } catch (err) {
      console.error(`[Socket.io] Erro ao entrar na sala:`, err);
    }
  });
  
  // Generic timer start
  socket.on('start_timer', async ({ duration }) => {
    try {
      const participant = await roomService.getParticipantBySocketId(socket.id);
      if (!participant) {
        return;
      }
      const roomId = participant.ROOM_ID;

      // Clear any existing timer for this room
      if (timers[roomId] && timers[roomId].intervalId) {
        clearInterval(timers[roomId].intervalId);
      }

      let timerValue = duration; // Duration is expected in seconds
      timers[roomId] = {
        currentValue: timerValue,
        intervalId: null,
      };

      const intervalId = setInterval(() => {
        timerValue--;
        timers[roomId].currentValue = timerValue;
        io.to(roomId).emit('timer_update', timerValue);

        if (timerValue <= 0) {
          clearInterval(intervalId);
          io.to(roomId).emit('timer_end');
          delete timers[roomId];
        }
      }, 1000);

      timers[roomId].intervalId = intervalId;
      io.to(roomId).emit('timer_update', timerValue); // Send initial value immediately
    } catch (err) {
      console.error(`[Socket.io] Erro ao iniciar timer:`, err);
    }
  });

  socket.on('start_daily', async () => {
    try {
      const participant = await roomService.getParticipantBySocketId(socket.id);
      if (participant) {
        const roomId = participant.ROOM_ID;
        const participants = await roomService.getRoomParticipants(roomId);
        
        const shuffled = [...participants].sort(() => 0.5 - Math.random());
        
        dailyScrumStates[roomId] = {
          queue: shuffled.map(p => p.ID),
          completed: [],
          activeSpeaker: shuffled[0]?.ID || null,
        };

        io.to(roomId).emit('daily_state_update', dailyScrumStates[roomId]);
      }
    } catch (err) {
      console.error(`[Socket.io] Erro ao iniciar daily:`, err);
    }
  });

  socket.on('next_speaker', async () => {
    try {
      const participant = await roomService.getParticipantBySocketId(socket.id);
      if (participant) {
        const roomId = participant.ROOM_ID;
        const state = dailyScrumStates[roomId];

        if (state && state.activeSpeaker) {
          state.completed.push(state.activeSpeaker);
          state.queue = state.queue.filter(id => id !== state.activeSpeaker);
          state.activeSpeaker = state.queue[0] || null;
          
          io.to(roomId).emit('daily_state_update', state);
        }
      }
    } catch (err) {
      console.error(`[Socket.io] Erro ao avançar para próximo orador:`, err);
    }
  });
  
  socket.on('vote_card', async ({ card }) => {
    try {
      const participant = await roomService.getParticipantBySocketId(socket.id);
      if (participant) {
        await roomService.vote(participant.ROOM_ID, participant.ID, card);
        const votes = await roomService.getVotes(participant.ROOM_ID);
        const usersWhoVoted = votes.map(v => v.USER_ID);
        io.to(participant.ROOM_ID).emit('votes_update', usersWhoVoted);
      }
    } catch (err) {
      console.error(`[Socket.io] Erro ao votar:`, err);
    }
  });

  socket.on('reveal_votes', async () => {
    try {
      const participant = await roomService.getParticipantBySocketId(socket.id);
      if (participant) {
        const votes = await roomService.getVotes(participant.ROOM_ID);
        io.to(participant.ROOM_ID).emit('votes_revealed', votes);
      }
    } catch (err) {
      console.error(`[Socket.io] Erro ao revelar votos:`, err);
    }
  });

  socket.on('reset_votes', async () => {
    try {
      const participant = await roomService.getParticipantBySocketId(socket.id);
      if (participant) {
        await roomService.resetVotes(participant.ROOM_ID);
        io.to(participant.ROOM_ID).emit('votes_update', {});
      }
    } catch (err) {
      console.error(`[Socket.io] Erro ao resetar votos:`, err);
    }
  });

  socket.on('end_meeting', async () => {
    try {
        const participant = await roomService.getParticipantBySocketId(socket.id);
        if (participant) {
            const room = await roomService.getRoomById(participant.ROOM_ID);
            if (room && room.ID_CERIMONIA) {
                await ceremonyService.completeCeremony(room.ID_CERIMONIA);
                io.to(participant.ROOM_ID).emit('meeting_ended');
            }
        }
    } catch (err) {
        console.error(`[Socket.io] Erro ao encerrar reunião:`, err);
    }
  });

  socket.on('media_state_change', async ({ camOn, micOn }) => {
    try {
      const participant = await roomService.getParticipantBySocketId(socket.id);
      if (participant) {
        await roomService.updateParticipantMediaState(socket.id, camOn, micOn);
        const participants = await roomService.getRoomParticipants(participant.ROOM_ID);
        io.to(participant.ROOM_ID).emit('room_state', { participants });
      }
    } catch (err) {
      console.error(`[Socket.io] Erro ao alterar estado de midia:`, err);
    }
  });

  socket.on('disconnect', async () => {
    try {
      const participant = await roomService.getParticipantBySocketId(socket.id);
      if (participant) {
        await roomService.leaveRoom(socket.id);
        const participants = await roomService.getRoomParticipants(participant.ROOM_ID);
        io.to(participant.ROOM_ID).emit('room_state', { participants });
      }
    } catch (err) {
      console.error(`[Socket.io] Erro ao desconectar:`, err);
    }
  });
});

const PORT = 3002;

async function startServer() {
  try {
    await oracleService.initialize();
    server.listen(PORT, () => {
      console.log(`🚀 Backend server running on http://localhost:${PORT}`);
      console.log(`yg Oracle DB Connected & Ready`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
}

startServer();

process.on('SIGINT', async () => {
  await oracleService.close();
  process.exit(0);
});


app.get('/api/test-db', async (req, res) => {
  try {
    const result = await oracleService.execute('SELECT * FROM TB_SN_USERS');
    res.json({ status: 'success', data: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Erro no banco de dados' });
  }
});

app.post('/api/sprints', protectedRoute, adminAuth, async (req, res) => {
  const { title, duration, startDate, goal } = req.body;

  if (!title || !duration || !startDate) {
    return res.status(400).json({ error: 'Campos obrigatórios: title, duration, startDate' });
  }

  try {
    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + parseInt(duration));
    const endDate = end.toISOString().split('T')[0];

    const sql = `
      INSERT INTO TB_SN_SPRINTS (TITLE, DURATION, START_DATE, END_DATE, GOAL, STATUS)
      VALUES (:title, :duration, :startDate, :endDate, :goal, 'PLANNING')
      RETURNING ID INTO :id
    `;

    const binds = {
      title: title,
      duration: duration,
      startDate: startDate,
      endDate: endDate,
      goal: goal || 'Sem meta definida',
      id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
    };

    const result = await oracleService.execute(sql, binds);
    const newId = result.outBinds.id[0];

    const ceremonyDurations = {
      'Planning': 480,
      'Review': 240,
      'Retrospective': 180,
      'Daily Scrum': 15
    };

    await ceremonyService.createCeremony(newId, { nm_cerimonia: 'Planning', dt_inicio: startDate, st_status: 'Scheduled', duration: ceremonyDurations['Planning'] });
    await ceremonyService.createCeremony(newId, { nm_cerimonia: 'Review', dt_inicio: endDate, st_status: 'Scheduled', duration: ceremonyDurations['Review'] });
    await ceremonyService.createCeremony(newId, { nm_cerimonia: 'Retrospective', dt_inicio: endDate, st_status: 'Scheduled', duration: ceremonyDurations['Retrospective'] });

    let currentDay = new Date(start);
    while (currentDay <= end) {
        const dayOfWeek = currentDay.getDay();
        if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Not Sunday or Saturday
            await ceremonyService.createCeremony(newId, { 
                nm_cerimonia: 'Daily Scrum', 
                dt_inicio: currentDay.toISOString().split('T')[0], 
                st_status: 'Scheduled',
                duration: ceremonyDurations['Daily Scrum']
            });
        }
        currentDay.setDate(currentDay.getDate() + 1);
    }

    res.status(201).json({ 
      status: 'success', 
      sprintId: newId,
      message: 'Sprint persistida com sucesso!' 
    });

  } catch (err) {
    console.error('[API] Erro ao criar sprint:', err);
    res.status(500).json({ error: 'Erro interno ao salvar sprint.' });
  }
});

app.put('/api/sprints/:id', protectedRoute, adminAuth, async (req, res) => {
  const { id } = req.params;
  const { title, duration, startDate, goal, status } = req.body;

  if (!title || !duration || !startDate) {
    return res.status(400).json({ error: 'Campos obrigatórios: title, duration, startDate' });
  }

  try {
    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + parseInt(duration));
    const endDate = end.toISOString().split('T')[0];

    const sql = `
      UPDATE TB_SN_SPRINTS
      SET TITLE = :title, DURATION = :duration, START_DATE = :startDate, END_DATE = :endDate, GOAL = :goal, STATUS = :status
      WHERE ID = :id
    `;

    const binds = {
      title: title,
      duration: duration,
      startDate: startDate,
      endDate: endDate,
      goal: goal || 'Sem meta definida',
      status: status || 'PLANNING',
      id: id
    };

    const result = await oracleService.execute(sql, binds);

    if (result.rowsAffected === 0) {
      return res.status(404).json({ error: 'Sprint não encontrada.' });
    }

    res.json({ status: 'success', message: 'Sprint atualizada com sucesso!' });

  } catch (err) {
    console.error('[API] Erro ao atualizar sprint:', err);
    res.status(500).json({ error: 'Erro interno ao atualizar sprint.' });
  }
});

app.delete('/api/sprints/:id', protectedRoute, adminAuth, async (req, res) => {
  const { id } = req.params;

  try {
    const sql = `DELETE FROM TB_SN_SPRINTS WHERE ID = :id`;
    const result = await oracleService.execute(sql, [id]);

    if (result.rowsAffected === 0) {
      return res.status(404).json({ error: 'Sprint não encontrada.' });
    }

    res.json({ status: 'success', message: 'Sprint deletada com sucesso!' });

  } catch (err) {
    console.error('[API] Erro ao deletar sprint:', err);
    res.status(500).json({ error: 'Erro interno ao deletar sprint.' });
  }
});

app.get('/api/sprints/:id', protectedRoute, async (req, res) => {
  const { id } = req.params;

  try {
    const sql = `SELECT * FROM TB_SN_SPRINTS WHERE ID = :id`;
    
    const result = await oracleService.execute(sql, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sprint não encontrada.' });
    }

    res.json({
      status: 'success',
      data: result.rows[0]
    });

  } catch (err) {
    console.error('[API] Erro ao buscar sprint:', err);
    res.status(500).json({ error: 'Erro interno ao buscar sprint.' });
  }
});

app.get('/api/sprints', protectedRoute, async (req, res) => {
  try {
    const sql = `SELECT * FROM TB_SN_SPRINTS ORDER BY START_DATE DESC`;
    const result = await oracleService.execute(sql);
    res.json({
      status: 'success',
      data: result.rows
    });
  } catch (err) {
    console.error('[API] Erro ao buscar sprints:', err);
    res.status(500).json({ error: 'Erro interno ao buscar sprints.' });
  }
});
