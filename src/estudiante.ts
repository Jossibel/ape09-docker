import { Pool } from "pg";

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

pool.on("error", (error) => {
  console.error("Se perdió la conexión con PostgreSQL:", error.message);
});

export interface Estudiante {
  nombre: string;
  correo: string;
  ciclo: number;
}

export async function crearTabla() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS estudiantes (
      id SERIAL PRIMARY KEY,
      nombre TEXT NOT NULL,
      correo TEXT NOT NULL,
      ciclo INTEGER NOT NULL CHECK (ciclo BETWEEN 1 AND 10)
    )
  `);
}

export async function listarEstudiantes() {
  const resultado = await pool.query("SELECT * FROM estudiantes ORDER BY id");
  return resultado.rows;
}

export async function crearEstudiante(e: Estudiante) {
  const resultado = await pool.query(
    "INSERT INTO estudiantes (nombre, correo, ciclo) VALUES ($1, $2, $3) RETURNING *",
    [e.nombre, e.correo, e.ciclo]
  );
  return resultado.rows[0];
}
