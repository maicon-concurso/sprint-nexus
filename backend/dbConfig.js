require('dotenv').config();

module.exports = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectString: process.env.DB_CONNECT_STRING,
  poolMin: 2, // Mantém pelo menos 2 conexões abertas
  poolMax: 10, // Máximo de 10 conexões simultâneas
  poolIncrement: 1 // Abre novas de 1 em 1
};