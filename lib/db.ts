import mysql from 'mysql2/promise'

declare global {
  // eslint-disable-next-line no-var
  var __kadoraPool: mysql.Pool | undefined
}

function getPoolConfig(): mysql.PoolOptions {
  const host = process.env.TIDB_HOST
  const port = Number(process.env.TIDB_PORT || 4000)
  const user = process.env.TIDB_USER
  const password = process.env.TIDB_PASSWORD
  const database = process.env.TIDB_DATABASE || 'kadora'

  if (!host || !user || !password) {
    throw new Error(
      'Configuration TiDB manquante : vérifiez TIDB_HOST, TIDB_USER et TIDB_PASSWORD dans .env.local',
    )
  }

  return {
    host,
    port,
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 5,
    idleTimeout: 60000,
    connectTimeout: 8000,
    enableKeepAlive: true,
    ssl: {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true,
    },
  }
}

export function getPool(): mysql.Pool {
  if (!globalThis.__kadoraPool) {
    globalThis.__kadoraPool = mysql.createPool(getPoolConfig())
  }
  return globalThis.__kadoraPool
}

export type ExecuteParams = Parameters<mysql.Pool['execute']>[1]

export async function query<T = unknown>(sql: string, params?: ExecuteParams): Promise<T[]> {
  const [rows] = await getPool().execute(sql, params)
  return rows as T[]
}
