import express from "express";
import mongoose from "mongoose";
import { Estudiante } from "./estudiante";

const PORT = Number(process.env.PORT) || 3000;
const MONGO_URI = process.env.MONGO_URI;

const app = express();
app.use(express.json());

app.get("/salud", (_req, res) => {
  const conectada = mongoose.connection.readyState === 1;
  res
    .status(conectada ? 200 : 503)
    .json({ api: "ok", baseDatos: conectada ? "conectada" : "desconectada" });
});

app.get("/estudiantes", async (_req, res) => {
  res.json(await Estudiante.find());
});

app.post("/estudiantes", async (req, res) => {
  try {
    const nuevo = await Estudiante.create(req.body);
    console.log(`Estudiante registrado: ${nuevo.nombre}`);
    res.status(201).json(nuevo);
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({ error: error.message });
      return;
    }
    throw error;
  }
});

async function iniciar() {
  if (!MONGO_URI) {
    throw new Error("Falta la variable de entorno MONGO_URI");
  }
  await mongoose.connect(MONGO_URI);
  console.log("Conectado a MongoDB");

  const servidor = app.listen(PORT, () => {
    console.log(`API escuchando en el puerto ${PORT}`);
  });

  // docker compose stop envía SIGTERM: cerramos la API y la conexión
  process.on("SIGTERM", () => {
    servidor.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  });
}

iniciar().catch((error) => {
  console.error("No se pudo iniciar la API:", error.message);
  process.exit(1);
});
