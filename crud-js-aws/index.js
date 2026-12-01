require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("./swagger.json");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: parseInt(process.env.DB_PORT || "3307"),
  user: process.env.DB_USER || "admin",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "hospital",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function probarConexion() {
  try {
    const conexion = await db.getConnection();
    console.log("Conexión exitosa a la base de datos MySQL (AWS RDS).");
    conexion.release();
  } catch (error) {
    console.warn(
      "Advertencia: No se pudo conectar a la base de datos en este momento.",
    );
    console.warn(
      "Si usas el túnel SSM de AWS, asegúrate de tenerlo abierto en el puerto 3307.",
    );
    console.warn(`   Detalle del error: ${error.message}\n`);
  }
}

app.use("/swagger", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get("/", (req, res) => {
  res.redirect("/swagger");
});

app.get("/hospitales", async (req, res) => {
  try {
    const [filas] = await db.query(
      "SELECT id_hospital, nombre, direccion, ciudad, telefono FROM hospitales ORDER BY id_hospital ASC",
    );
    res.json(filas);
  } catch (error) {
    console.error("Error al obtener hospitales:", error);
    res
      .status(500)
      .json({ error: "Error al consultar los hospitales en la base de datos" });
  }
});

// hospitales

app.get("/hospitales/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [filas] = await db.query(
      "SELECT id_hospital, nombre, direccion, ciudad, telefono FROM hospitales WHERE id_hospital = ?",
      [id],
    );

    if (filas.length === 0) {
      return res.status(404).json({ mensaje: "Hospital no encontrado" });
    }

    res.json(filas[0]);
  } catch (error) {
    console.error(`Error al obtener hospital ${id}:`, error);
    res.status(500).json({ error: "Error al consultar el hospital" });
  }
});

app.post("/hospitales", async (req, res) => {
  const { nombre, direccion, ciudad, telefono } = req.body;

  if (!nombre || !direccion || !ciudad || !telefono) {
    return res.status(400).json({
      error:
        "Todos los campos son obligatorios: nombre, direccion, ciudad, telefono",
    });
  }

  try {
    const [resultado] = await db.query(
      "INSERT INTO hospitales (nombre, direccion, ciudad, telefono) VALUES (?, ?, ?, ?)",
      [nombre, direccion, ciudad, telefono],
    );

    res.status(201).json({
      mensaje: "Hospital creado exitosamente",
      id_hospital: resultado.insertId,
      nombre,
      direccion,
      ciudad,
      telefono,
    });
  } catch (error) {
    console.error("Error al insertar hospital:", error);
    res
      .status(500)
      .json({ error: "Error al registrar el hospital en la base de datos" });
  }
});

app.put("/hospitales/:id", async (req, res) => {
  const { id } = req.params;
  const { nombre, direccion, ciudad, telefono } = req.body;

  const datos = {};
  if (nombre !== undefined) datos.nombre = nombre;
  if (direccion !== undefined) datos.direccion = direccion;
  if (ciudad !== undefined) datos.ciudad = ciudad;
  if (telefono !== undefined) datos.telefono = telefono;

  if (Object.keys(datos).length === 0) {
    return res.status(400).json({
      error:
        "Debes enviar al menos un campo para actualizar (nombre, direccion, ciudad o telefono)",
    });
  }

  try {
    const [resultado] = await db.query(
      "UPDATE hospitales SET ? WHERE id_hospital = ?",
      [datos, id],
    );

    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ mensaje: "Hospital no encontrado para actualizar" });
    }

    res.json({
      mensaje: "Hospital actualizado correctamente",
      id_hospital: parseInt(id, 10),
      ...datos,
    });
  } catch (error) {
    console.error(`Error al actualizar hospital ${id}:`, error);
    res.status(500).json({ error: "Error al actualizar el hospital" });
  }
});

app.delete("/hospitales/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [resultado] = await db.query(
      "DELETE FROM hospitales WHERE id_hospital = ?",
      [id],
    );

    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ mensaje: "Hospital no encontrado para eliminar" });
    }

    res.json({ mensaje: `Hospital con ID ${id} eliminado correctamente` });
  } catch (error) {
    console.error(`Error al eliminar hospital ${id}:`, error);
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(400).json({
        error:
          "No se puede eliminar el hospital porque tiene médicos asociados. Elimina primero sus médicos.",
      });
    }
    res.status(500).json({ error: "Error al eliminar el hospital" });
  }
});

// medicos

app.get("/medicos", async (req, res) => {
  try {
    const [filas] = await db.query(
      "SELECT id_medico, nombre, apellido, especialidad, telefono, email FROM medicos ORDER BY id_medico ASC",
    );
    res.json(filas);
  } catch (error) {
    console.error("Error al obtener médicos:", error);
    res
      .status(500)
      .json({ error: "Error al consultar los medicos en la base de datos" });
  }
});

app.get("/medicos/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [filas] = await db.query(
      "SELECT id_medico, nombre, apellido, especialidad, telefono, email FROM medicos WHERE id_medico = ?", [id],
    );

    if ( filas.length === 0) {
      return res.status(404).json({mensaje: "Medico no encontrado"});
    }

    res.json(filas[0]);

  } catch(error) {
    res.status(500).json({error: "Error al consultar el medico"});
  }
});

app.post("/medicos", async (req, res) => {
  const { nombre, apellido, especialidad, telefono, email } = req.body;

  if (!nombre || !apellido || !especialidad || !email) {
    return res.status(400).json({
      error: "Campos requeridos: nombre, apellido, especialidad, email",
    });
  }

  try {
    const [resultado] = await db.query(
      `INSERT INTO medicos (nombre, apellido, especialidad, telefono, email) 
       VALUES (?, ?, ?, ?, ?)`,
      [nombre, apellido, especialidad, telefono || "", email],
    );

    res.status(201).json({
      mensaje: "Médico registrado exitosamente",
      id_medico: resultado.insertId,
      nombre,
      apellido,
      especialidad,
      telefono: telefono || "",
      email,
    });
  } catch (error) {
    console.error("Error al registrar médico:", error);
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({
        error: "El correo electrónico ya se encuentra registrado",
      });
    }
    res
      .status(500)
      .json({ error: "Error al registrar el médico en la base de datos" });
  }
});

app.put("/medicos/:id", async (req, res) => {
  const { id } = req.params;
  const { nombre, apellido, especialidad, telefono, email } = req.body;

  const datos = {};
  if (nombre !== undefined) datos.nombre = nombre;
  if (apellido !== undefined) datos.apellido = apellido;
  if (especialidad !== undefined) datos.especialidad = especialidad;
  if (telefono !== undefined) datos.telefono = telefono;
  if (email !== undefined) datos.email = email;

  if (Object.keys(datos).length === 0) {
    return res.status(400).json({
      error:
        "Debes enviar al menos un campo para actualizar: nombre, apellido, especialidad, telefono, email",
    });
  }

  try {
    const [resultado] = await db.query(
      "UPDATE medicos SET ? WHERE id_medico = ?",
      [datos, id],
    );

    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ mensaje: "Médico no encontrado para actualizar" });
    }

    res.json({
      mensaje: "Médico actualizado exitosamente",
      id_medico: parseInt(id, 10),
      ...datos,
    });
  } catch (error) {
    console.error(`Error al actualizar médico ${id}:`, error);
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({
        error: "El correo electrónico ya pertenece a otro médico",
      });
    }
    res.status(500).json({ error: "Error al actualizar el médico" });
  }
});

app.delete("/medicos/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [resultado] = await db.query(
      "DELETE FROM medicos WHERE id_medico = ?",
      [id],
    );

    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ mensaje: "Médico no encontrado para eliminar" });
    }

    res.json({ mensaje: `Médico con ID ${id} eliminado correctamente` });
  } catch (error) {
    console.error(`Error al eliminar médico ${id}:`, error);
    res.status(500).json({ error: "Error al eliminar el médico" });
  }
});

app.listen(PORT, async () => {
  console.log(`Servidor Express iniciado con éxito`);
  console.log(`Dirección base:   http://localhost:${PORT}`);
  console.log(`Swagger UI Docs:  http://localhost:${PORT}/swagger`);
  await probarConexion();
});
