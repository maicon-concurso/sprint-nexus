const sqlUp = `
ALTER TABLE TB_SN_ROOMS
ADD (
    ID_CERIMONIA NUMBER,
    CONSTRAINT FK_ROOMS_CERIMONIA FOREIGN KEY (ID_CERIMONIA) REFERENCES TB_SN_CERIMONIAS (ID_CERIMONIA) ON DELETE SET NULL
)
`;

const sqlDown = `
ALTER TABLE TB_SN_ROOMS
DROP CONSTRAINT FK_ROOMS_CERIMONIA
DROP COLUMN ID_CERIMONIA
`;

async function up(oracleService) {
  await oracleService.execute(sqlUp);
}

async function down(oracleService) {
  await oracleService.execute(sqlDown);
}

module.exports = {
  up,
  down
};
