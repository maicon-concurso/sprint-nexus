const oracledb = require('oracledb');
const oracleService = require('./oracleService');

// Função para buscar todas as cerimônias de uma sprint específica
async function getCeremoniesBySprintId(sprintId) {
    const query = `SELECT * FROM TB_SN_CERIMONIAS WHERE ID_SPRINT = :sprintId ORDER BY DT_INICIO`;
    const params = { sprintId };
    const result = await oracleService.execute(query, params);
    return result.rows;
}

// Função para criar uma nova cerimônia para uma sprint
async function createCeremony(sprintId, ceremonyData) {
    // Desestrutura os dados da cerimônia recebidos no corpo da requisição
    const { nm_cerimonia, dt_inicio, st_status, ds_cerimonia, duration } = ceremonyData;
    // Query SQL para inserir uma nova cerimônia na tabela
    const query = `INSERT INTO TB_SN_CERIMONIAS (ID_SPRINT, NM_CERIMONIA, DT_INICIO, ST_STATUS, DS_CERIMONIA, DURATION) 
                   VALUES (:sprintId, :nm_cerimonia, :dt_inicio, :st_status, :ds_cerimonia, :duration)
                   RETURNING ID_CERIMONIA INTO :id`;
    // Parâmetros para a query SQL
    const params = {
        sprintId: sprintId,
        nm_cerimonia: nm_cerimonia,
        dt_inicio: dt_inicio,
        st_status: st_status,
        ds_cerimonia: ds_cerimonia,
        duration: duration,
        id: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT } // Parâmetro de saída para obter o ID da cerimônia criada
    };
    const result = await oracleService.execute(query, params);
    const ceremonyId = result.outBinds.id[0];
    // Retorna os dados da cerimônia criada, incluindo o novo ID
    return { id_cerimonia: ceremonyId, id_sprint: sprintId, ...ceremonyData };
}

async function completeCeremony(ceremonyId) {
    const query = `UPDATE TB_SN_CERIMONIAS SET ST_STATUS = 'COMPLETED' WHERE ID_CERIMONIA = :ceremonyId`;
    await oracleService.execute(query, [ceremonyId]);
}

module.exports = {
    getCeremoniesBySprintId,
    createCeremony,
    completeCeremony,
};
