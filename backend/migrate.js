require('dotenv').config();
const fs = require('fs/promises');
const path = require('path');
const oracleService = require('./services/oracleService');

const MIGRATIONS_TABLE = 'TB_SN_MIGRATIONS';
const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

async function checkMigrationsTable() {
    try {
        await oracleService.execute(`SELECT 1 FROM ${MIGRATIONS_TABLE} WHERE 1 = 0`);
    } catch (err) {
        // ORA-00942: table or view does not exist
        if (err.errorNum === 942) {
            console.log('Migrations table not found. Creating it...');
            const createTableSql = `
                CREATE TABLE ${MIGRATIONS_TABLE} (
                    MIGRATION_NAME VARCHAR2(255) NOT NULL,
                    EXECUTED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    PRIMARY KEY (MIGRATION_NAME)
                )
            `;
            await oracleService.execute(createTableSql);
            console.log('Migrations table created.');
        } else {
            throw err;
        }
    }
}

async function getRanMigrations() {
    const result = await oracleService.execute(`SELECT MIGRATION_NAME FROM ${MIGRATIONS_TABLE}`);
    return new Set(result.rows.map(row => row.MIGRATION_NAME));
}

async function run() {
    try {
        await oracleService.initialize();
        console.log('Database connection initialized.');

        await checkMigrationsTable();

        const ranMigrations = await getRanMigrations();
        const migrationFiles = (await fs.readdir(MIGRATIONS_DIR)).filter(f => f.endsWith('.js')).sort();

        for (const file of migrationFiles) {
            if (ranMigrations.has(file)) {
                console.log(`- Skipping already run migration: ${file}`);
                continue;
            }

            console.log(`+ Running migration: ${file}...`);
            const migration = require(path.join(MIGRATIONS_DIR, file));
            await migration.up(oracleService);

            await oracleService.execute(`INSERT INTO ${MIGRATIONS_TABLE} (MIGRATION_NAME) VALUES (:1)`, [file]);
            console.log(`  ...completed and logged: ${file}`);
        }

        console.log('\nMigrations finished successfully.');

    } catch (err) {
        console.error('Migration failed:', err);
        process.exitCode = 1;
    } finally {
        await oracleService.close();
        console.log('Database connection closed.');
    }
}

run();
