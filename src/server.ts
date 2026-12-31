import express from "express";
import { crearEstudiante, crearTabla, listarEstudiantes, pool } from "./estudiante";

const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(express.json());

app.get("/salud", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ api: "ok", baseDatos: "conectada" });
  } catch {
    res.status(503).json({ api: "ok", baseDatos: "desconectada" });
  }
});

app.get("/estudiantes", async (_req, res) => {
  res.json(await listarEstudiantes());
});

app.post("/estudiantes", async (req, res) => {
  const { nombre, correo, ciclo } = req.body ?? {};
  const cicloValido = Number.isInteger(ciclo) && ciclo >= 1 && ciclo <= 10;
  if (typeof nombre !== "string" || !nombre || typeof correo !== "string" || !correo || !cicloValido) {
    res.status(400).json({ error: "Se necesita nombre, correo y ciclo (de 1 a 10)" });
    return;
  }
  const nuevo = await crearEstudiante({ nombre, correo, ciclo });
  console.log(`Estudiante registrado: ${nuevo.nombre}`);
  res.status(201).json(nuevo);
});

async function iniciar() {
  if (!process.env.DATABASE_URL) {
    throw new Error("Falta la variable de entorno DATABASE_URL");
  }
  await crearTabla();
  console.log("Conectado a PostgreSQL");

  const servidor = app.listen(PORT, () => {
    console.log(`API escuchando en el puerto ${PORT}`);
  });

  // docker compose stop envía SIGTERM: cerramos la API y la conexión
  process.on("SIGTERM", () => {
    servidor.close(async () => {
      await pool.end();
      process.exit(0);
    });
  });
}

iniciar().catch((error) => {
  console.error("No se pudo iniciar la API:", error.message);
  process.exit(1);
});
