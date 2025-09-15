// Playwright custom reporter that resets the WP DB after each test
// by importing the baseline SQL snapshot.

/* eslint-disable no-console */
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

function unquote(val) {
  if (typeof val !== 'string') return val;
  const trimmed = val.trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function runCmd(cmd, env) {
  return new Promise((resolve, reject) => {
    const proc = spawn(cmd, { shell: true, env });
    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', (d) => (stdout += String(d)));
    proc.stderr.on('data', (d) => (stderr += String(d)));
    proc.on('close', (code) => {
      if (code === 0) return resolve({ stdout, stderr });
      reject(new Error(stderr || `command exited with code ${code}`));
    });
  });
}

function importSql({
  host,
  port,
  socket,
  user,
  password,
  database,
  sqlFile,
}) {
  const args = [];
  if (socket) {
    args.push('--protocol=SOCKET', '--socket', socket);
  } else {
    const hostArg = host && host !== 'localhost' ? host : '127.0.0.1';
    if (hostArg) args.push('-h', hostArg);
    if (port) args.push('-P', String(port));
    args.push('--protocol=TCP');
  }
  if (user) args.push('-u', user);
  args.push('--default-character-set=utf8mb4', '--force');

  // Avoid leaking password via CLI args; prefer MYSQL_PWD env var.
  const env = { ...process.env };
  if (password) env.MYSQL_PWD = password;

  const base = `mysql ${args
    .map((a) => (a.includes(' ') ? `'${a}'` : a))
    .join(' ')} ${database}`;
  const importCmd = `${base} < '${sqlFile}'`;
  return runCmd(importCmd, env);
}

async function wpCliImport({ sqlFile, wpPath, wpBinary = 'wp' }) {
  const env = { ...process.env };
  const args = [wpBinary, 'db', 'import', `'${sqlFile}'`, '--yes'];
  if (wpPath) args.push(`--path='${wpPath}'`);
  const cmd = args.join(' ');
  return runCmd(cmd, env);
}

class DbResetReporter {
  constructor() {
    const root = process.cwd();
    // Optional SQL path from env. If not set or missing, skip resets.
    const sqlFromEnv = unquote(process.env.DB_RESET_SQL);
    if (sqlFromEnv) {
      const resolved = path.isAbsolute(sqlFromEnv)
        ? sqlFromEnv
        : path.join(root, sqlFromEnv);
      if (fs.existsSync(resolved)) {
        this.sqlFile = resolved;
      } else {
        console.warn(`[db-reset-reporter] DB_RESET_SQL points to a missing file: ${resolved}. Skipping DB reset.`);
        this.sqlFile = undefined;
      }
    } else {
      this.sqlFile = undefined;
    }

    // Read DB connection from env
    this.db = {
      host: unquote(process.env.DB_HOST || '127.0.0.1'),
      port: process.env.DB_PORT || 3306,
      socket: unquote(process.env.DB_SOCKET),
      user: unquote(process.env.DB_USER),
      password: unquote(process.env.DB_PASSWORD),
      database: unquote(process.env.DB_NAME),
    };

    // Optional: use WP-CLI if path is provided
    this.wp = {
      path: unquote(process.env.WP_PATH),
      bin: unquote(process.env.WP_CLI_BIN) || 'wp',
    };

    // Basic validation once at startup
    const requiredKeys = ['user', 'database'];
    // If socket not provided, also require host
    if (!this.db.socket) requiredKeys.push('host');
    const missing = requiredKeys.filter((k) => !this.db[k]);
    if ((!this.sqlFile) || (missing.length && !this.wp.path)) {
      console.warn(
        `[db-reset-reporter] DB reset disabled. ` +
          (!this.sqlFile ? 'DB_RESET_SQL is not set or file missing. ' : '') +
          (missing.length && !this.wp.path
            ? `Missing DB env vars: ${missing.join(', ')}. Set WP_PATH to use WP-CLI instead.`
            : '')
      );
      this.skip = true;
    } else {
      this.skip = false;
    }
  }

  async onTestEnd(test) {
    if (this.skip) return;
    try {
      if (this.wp.path) {
        await wpCliImport({ sqlFile: this.sqlFile, wpPath: this.wp.path, wpBinary: this.wp.bin });
      } else {
        await importSql({ ...this.db, sqlFile: this.sqlFile });
      }
      // Quick health check: ensure DB responds post-import
      if (!this.wp.path) {
        const args = [];
        if (this.db.socket) args.push(`--protocol=SOCKET --socket '${this.db.socket}'`);
        else args.push(`--protocol=TCP -h ${(this.db.host && this.db.host !== 'localhost') ? this.db.host : '127.0.0.1'} -P ${this.db.port || 3306}`);
        const env = { ...process.env };
        if (this.db.password) env.MYSQL_PWD = this.db.password;
        const pingCmd = `mysql ${args.join(' ')} -u ${this.db.user} -e 'SELECT 1' ${this.db.database}`;
        await runCmd(pingCmd, env);
      }
      // Optional log for visibility in CI output
      console.log(`[db-reset-reporter] Reset DB after: ${test.title}`);
    } catch (err) {
      console.error('[db-reset-reporter] Failed to reset DB:', err.message);
      // Do not fail the test run due to reset issues; surface in logs.
    }
  }
}

module.exports = DbResetReporter;
