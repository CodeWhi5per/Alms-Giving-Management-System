import mysql from 'mysql2/promise';

let pool: mysql.Pool | null = null;

export async function getPool(): Promise<mysql.Pool> {
  if (pool) {
    return pool;
  }

  pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'dansala_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  return pool;
}

export async function getConnection(): Promise<mysql.PoolConnection> {
  const pool = await getPool();
  return pool.getConnection();
}

export async function executeQuery<T>(
  query: string,
  values?: (string | number | boolean | null)[]
): Promise<T[]> {
  const connection = await getConnection();
  try {
    const [rows] = await connection.query(query, values);
    return rows as T[];
  } finally {
    await connection.end();
  }
}

export async function executeInsert(
  query: string,
  values?: (string | number | boolean | null)[]
): Promise<{ id: number; affectedRows: number }> {
  const connection = await getConnection();
  try {
    const [result] = await connection.query(query, values);
    const insertResult = result as mysql.ResultSetHeader;
    return {
      id: insertResult.insertId,
      affectedRows: insertResult.affectedRows,
    };
  } finally {
    await connection.end();
  }
}

export async function executeUpdate(
  query: string,
  values?: (string | number | boolean | null)[]
): Promise<{ affectedRows: number }> {
  const connection = await getConnection();
  try {
    const [result] = await connection.query(query, values);
    const updateResult = result as mysql.ResultSetHeader;
    return {
      affectedRows: updateResult.affectedRows,
    };
  } finally {
    await connection.end();
  }
}

