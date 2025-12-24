const sql = `
ALTER TABLE TB_SN_CERIMONIAS
ADD DURATION NUMBER
`;

async function up(oracleService) {
  await oracleService.execute(sql);
}

async function down(oracleService) {
  await oracleService.execute(`
    ALTER TABLE TB_SN_CERIMONIAS
    DROP COLUMN DURATION
  `);
}

module.exports = {
  up,
  down
};
