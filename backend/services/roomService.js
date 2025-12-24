const oracledb = require('oracledb');
const oracleService = require('./oracleService');

async function createRoom(ceremonyId) {
  // Handle instant meetings
  if (!ceremonyId) {
    const sql = `
      INSERT INTO TB_SN_ROOMS (SPRINT_ID, ID_CERIMONIA, STATUS)
      VALUES (NULL, NULL, 'active')
      RETURNING ID INTO :id
    `;
    const binds = {
      id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
    };
    const result = await oracleService.execute(sql, binds);
    return result.outBinds.id[0];
  }

  // Handle ceremony-based meetings
  const ceremonyQuery = `SELECT ID_SPRINT FROM TB_SN_CERIMONIAS WHERE ID_CERIMONIA = :ceremonyId`;
  const ceremonyResult = await oracleService.execute(ceremonyQuery, [ceremonyId]);
  
  if (!ceremonyResult.rows || ceremonyResult.rows.length === 0) {
    throw new Error('Ceremony not found');
  }
  const sprintId = ceremonyResult.rows[0].ID_SPRINT;

  const sql = `
    INSERT INTO TB_SN_ROOMS (SPRINT_ID, ID_CERIMONIA, STATUS)
    VALUES (:sprintId, :ceremonyId, 'active')
    RETURNING ID INTO :id
  `;
  const binds = {
    sprintId: sprintId,
    ceremonyId: ceremonyId,
    id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
  };
  const result = await oracleService.execute(sql, binds);
  return result.outBinds.id[0];
}

async function joinRoom(roomId, userId, socketId, camOn, micOn) {
  const sql = `
    INSERT INTO TB_SN_PARTICIPANTS (ROOM_ID, USER_ID, SOCKET_ID, CAM_ON, MIC_ON)
    VALUES (:roomId, :userId, :socketId, :camOn, :micOn)
    RETURNING ID INTO :id
  `;
  const binds = {
    roomId: roomId,
    userId: userId,
    socketId: socketId,
    camOn: camOn ? 1 : 0,
    micOn: micOn ? 1 : 0,
    id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
  };
  const result = await oracleService.execute(sql, binds);
  return result.outBinds.id[0];
}

async function leaveRoom(socketId) {
  const sql = `
    UPDATE TB_SN_PARTICIPANTS
    SET LEFT_AT = CURRENT_TIMESTAMP
    WHERE SOCKET_ID = :socketId
  `;
  await oracleService.execute(sql, [socketId]);
}

async function getRoomParticipants(roomId) {
  const sql = `
    SELECT u.ID, u.NAME, u.AVATAR, p.CAM_ON, p.MIC_ON
    FROM TB_SN_PARTICIPANTS p
    JOIN TB_SN_USERS u ON p.USER_ID = u.ID
    WHERE p.ROOM_ID = :roomId AND p.LEFT_AT IS NULL
  `;
  const result = await oracleService.execute(sql, [roomId]);
  return result.rows;
}

async function updateParticipantMediaState(socketId, camOn, micOn) {
  const sql = `
    UPDATE TB_SN_PARTICIPANTS
    SET CAM_ON = :camOn, MIC_ON = :micOn
    WHERE SOCKET_ID = :socketId
  `;
  await oracleService.execute(sql, [camOn, micOn, socketId]);
}

async function getParticipantBySocketId(socketId) {
  const sql = `
    SELECT ID, ROOM_ID
    FROM TB_SN_PARTICIPANTS
    WHERE SOCKET_ID = :socketId AND LEFT_AT IS NULL
  `;
  const result = await oracleService.execute(sql, [socketId]);
  return result.rows[0];
}

async function vote(roomId, participantId, cardValue) {
  const sql = `
    INSERT INTO TB_SN_VOTES (ROOM_ID, PARTICIPANT_ID, CARD_VALUE)
    VALUES (:roomId, :participantId, :cardValue)
  `;
  await oracleService.execute(sql, [roomId, participantId, cardValue]);
}

async function getVotes(roomId) {
  const sql = `
    SELECT p.USER_ID, v.CARD_VALUE
    FROM TB_SN_VOTES v
    JOIN TB_SN_PARTICIPANTS p ON v.PARTICIPANT_ID = p.ID
    WHERE v.ROOM_ID = :roomId
  `;
  const result = await oracleService.execute(sql, [roomId]);
  return result.rows;
}

async function resetVotes(roomId) {
  const sql = `
    DELETE FROM TB_SN_VOTES
    WHERE ROOM_ID = :roomId
  `;
  await oracleService.execute(sql, [roomId]);
}

async function getRoomById(roomId) {
  const sql = `
    SELECT ID, SPRINT_ID, ID_CERIMONIA
    FROM TB_SN_ROOMS
    WHERE ID = :roomId
  `;
  const result = await oracleService.execute(sql, [roomId]);
  return result.rows[0];
}

async function getRoomDetails(roomId) {
    const sql = `
        SELECT
            c.NM_CERIMONIA as CEREMONY_TITLE,
            c.DURATION as CEREMONY_DURATION,
            c.ST_STATUS as CEREMONY_STATUS,
            s.GOAL as SPRINT_GOAL,
            s.TITLE as SPRINT_TITLE
        FROM TB_SN_ROOMS r
        LEFT JOIN TB_SN_CERIMONIAS c ON r.ID_CERIMONIA = c.ID_CERIMONIA
        LEFT JOIN TB_SN_SPRINTS s ON c.ID_SPRINT = s.ID
        WHERE r.ID = :roomId
    `;
    const result = await oracleService.execute(sql, [roomId]);
    return result.rows[0];
}

async function getRoomIdByCeremonyId(ceremonyId) {
  console.log(`[roomService] Searching for room by ceremony ID: ${ceremonyId}`);
  const sql = `
    SELECT ID AS ROOM_ID
    FROM TB_SN_ROOMS
    WHERE ID_CERIMONIA = :ceremonyId
  `;
  const binds = { ceremonyId: ceremonyId };
  console.log(`[roomService] Executing SQL: ${sql.trim()} with binds: ${JSON.stringify(binds)}`);
  const result = await oracleService.execute(sql, binds);
  console.log(`[roomService] Query result for ceremony ID ${ceremonyId}: ${JSON.stringify(result.rows[0])}`);
  return result.rows[0]?.ROOM_ID; // Return the ROOM_ID or undefined if not found
}

module.exports = {
  createRoom,
  joinRoom,
  leaveRoom,
  getRoomParticipants,
  updateParticipantMediaState,
  getParticipantBySocketId,
  vote,
  getVotes,
  resetVotes,
  getRoomById,
  getRoomDetails,
  getRoomIdByCeremonyId
};
