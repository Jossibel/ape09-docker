import { Schema, model } from "mongoose";

const estudianteSchema = new Schema({
  nombre: { type: String, required: true },
  correo: { type: String, required: true },
  ciclo: { type: Number, required: true, min: 1, max: 10 },
});

export const Estudiante = model("Estudiante", estudianteSchema);
