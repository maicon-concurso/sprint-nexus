// Query SQL para adicionar a coluna de descrição na tabela de cerimônias
const sql = `
ALTER TABLE TB_SN_CERIMONIAS
ADD DS_CERIMONIA VARCHAR2(2000)
`;

/**
 * Função 'up' é executada quando a migração é aplicada.
 * Ela adiciona a coluna 'DS_CERIMONIA' na tabela 'TB_SN_CERIMONIAS'.
 * @param {object} oracleService - O serviço para executar queries no banco de dados Oracle.
 */
async function up(oracleService) {
  await oracleService.execute(sql);
}

/**
 * Função 'down' é executada quando a migração é revertida.
 * Ela remove a coluna 'DS_CERIMONIA' da tabela 'TB_SN_CERIMONIAS'.
 * @param {object} oracleService - O serviço para executar queries no banco de dados Oracle.
 */
async function down(oracleService) {
  await oracleService.execute(`
    ALTER TABLE TB_SN_CERIMONIAS
    DROP COLUMN DS_CERIMONIA
  `);
}

module.exports = {
  up,
  down
};
