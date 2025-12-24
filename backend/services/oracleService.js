const oracledb = require('oracledb');
const dbConfig = require('../dbConfig');

// Configura o formato de saída para Objetos JSON (mais fácil de usar no Front)
// Ex: Retorna { ID: 1, NAME: 'Ana' } ao invés de [1, 'Ana']
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

/**
 * Inicializa o Pool de Conexões.
 * Deve ser chamado apenas UMA vez quando o servidor sobe.
 */
async function initialize() {
  try {
    await oracledb.createPool(dbConfig);
    console.log('✅ Oracle Connection Pool started');
  } catch (err) {
    console.error('❌ Error creating connection pool:', err);
    throw err; // Se não conectar no banco, o servidor nem deve subir
  }
}

/**
 * Fecha o Pool de Conexões.
 * Usado quando desligamos o servidor (Ctrl+C).
 */
async function close() {
  try {
    await oracledb.getPool().close(10);
    console.log('🛑 Oracle Connection Pool closed');
  } catch (err) {
    console.error('❌ Error closing connection pool:', err);
  }
}

/**
 * Executa uma query SQL de forma segura.
 * @param {string} sql A query SQL
 * @param {Array|Object} binds Parâmetros para substituir na query (:id, :nome)
 * @param {Object} options Opções extras do oracledb
 */
async function execute(sql, binds = [], options = {}) {
  let connection;

  try {
    // 1. Pega uma conexão emprestada do Pool
    connection = await oracledb.getConnection();

    // 2. Executa a query
    // autoCommit: true garante que INSERT/UPDATE salvem na hora
    const result = await connection.execute(sql, binds, {
      autoCommit: true,
      ...options
    });

    return result;
  } catch (err) {
    console.error('❌ Error executing query:', err);
    throw err;
  } finally {
    // 3. SEMPRE devolve a conexão pro Pool, mesmo se der erro
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error('❌ Error closing connection:', err);
      }
    }
  }
}

module.exports = {
  initialize,
  close,
  execute
};