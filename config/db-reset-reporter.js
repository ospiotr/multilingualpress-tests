// Playwright custom reporter that resets the WP DB after each test
// by importing the baseline SQL snapshot.

/* eslint-disable no-console */
const { spawn } = require('child_process');
const path = require('path');
require('dotenv').config();

function importSql({
  host,
  port,
  socket,
  user,
  password,
  database,
  sqlFile,
}) {
  return new Promise((resolve, reject) => {
    const args = [];
    if (socket) {
      args.push('--socket', socket);
    } else {
      if (host) args.push('-h', host);
      if (port) args.push('-P', String(port));
    }
    if (user) args.push('-u', user);
    // Avoid leaking password via CLI args; prefer MYSQL_PWD env var.
    const env = { ...process.env };
    if (password) env.MYSQL_PWD = password;

    const cmd = `mysql ${args.map((a) => (a.includes(' ') ? `'${a}'` : a)).join(' ')} ${database} < '${sqlFile}'`;
    const proc = spawn(cmd, { shell: true, env });

    let stderr = '';
    proc.stderr.on('data', (d) => (stderr += String(d)));

    proc.on('close', (code) => {
      if (code === 0) return resolve();
      const msg = stderr || `mysql exited with code ${code}`;
      reject(new Error(msg));
    });
  });
}

class DbResetReporter {
  constructor() {
    const root = process.cwd();
    this.sqlFile = path.join(root, 'tests/fixtures/sql/local.sql');

    // Read DB connection from env
    this.db = {
      host: process.env.DB_HOST || '127.0.0.1',
      port: process.env.DB_PORT || 3306,
      socket: process.env.DB_SOCKET,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    };

    // Basic validation once at startup
    const requiredKeys = ['user', 'database'];
    // If socket not provided, also require host
    if (!this.db.socket) requiredKeys.push('host');
    const missing = requiredKeys.filter((k) => !this.db[k]);
    if (missing.length) {
      console.warn(
        `[db-reset-reporter] Missing DB env vars: ${missing.join(', ')}. ` +
          'Per-test DB reset will be skipped until configured.'
      );
      this.skip = true;
    } else {
      this.skip = false;
    }
  }

  async onTestEnd(test) {
    if (this.skip) return;
    try {
      await importSql({ ...this.db, sqlFile: this.sqlFile });
      // Optional log for visibility in CI output
      console.log(`[db-reset-reporter] Reset DB after: ${test.title}`);
    } catch (err) {
      console.error('[db-reset-reporter] Failed to reset DB:', err.message);
      // Do not fail the test run due to reset issues; surface in logs.
    }
  }
}

module.exports = DbResetReporter;
