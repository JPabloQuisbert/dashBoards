const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid'); // 👈 importar uuid

const app = express();
const PORT = 3000;
const DATA_PATH = path.join(__dirname, 'data', 'equipos.json');

app.use(express.static('public'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
// app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Crear carpeta uploads si no existe
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}
// Configuración de Multer para guardar archivos en /uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Aquí generamos un nombre único para evitar colisiones
    const ext = path.extname(file.originalname);
    const nombreArchivo = `${Date.now()}${ext}`;
    cb(null, nombreArchivo);
  }
});
const upload = multer({ storage });

// Servir carpeta uploads estáticamente para acceder a las imágenes
app.use('/uploads', express.static(uploadDir));
// Leer equipos
app.get('/api/equipos', (req, res) => {
  fs.readFile(DATA_PATH, 'utf8', (err, data) => {
    if (err) return res.status(500).send("Error leyendo datos");
    res.json(JSON.parse(data));
  });
});

// Agregar equipo
// Agregar equipo con subida de imagen
app.post('/api/equipos', upload.single('imagen'), (req, res) => {
  // req.body tendrá el nombre, etc.
  // req.file tendrá el archivo subido si lo hay
  const nuevo = req.body;
  nuevo.id = uuidv4();

  if (req.file) {
    nuevo.imagen = `/uploads/${req.file.filename}`; // ruta pública para frontend
  } else {
    nuevo.imagen = ''; // o una imagen por defecto si quieres
  }

  // Leer equipos actuales y agregar nuevo
  fs.readFile(DATA_PATH, 'utf8', (err, data) => {
    let equipos = err ? [] : JSON.parse(data);
    equipos.push(nuevo);

    fs.writeFile(DATA_PATH, JSON.stringify(equipos, null, 2), err => {
      if (err) return res.status(500).send("Error guardando equipo");
      res.status(201).json(nuevo);
    });
  });
});

// Editar equipo
app.put('/api/equipos/:id', (req, res) => {
  const id = req.params.id;
  const actualizado = req.body;

  fs.readFile(DATA_PATH, 'utf8', (err, data) => {
    if (err) return res.status(500).send("Error leyendo datos");

    let equipos = JSON.parse(data);
    const index = equipos.findIndex(eq => eq.id === id);
    if (index === -1) return res.status(404).send("Equipo no encontrado");

    equipos[index] = { ...equipos[index], ...actualizado };

    fs.writeFile(DATA_PATH, JSON.stringify(equipos, null, 2), err => {
      if (err) return res.status(500).send("Error guardando equipo");
      res.sendStatus(200);
    });
  });
});

// Eliminar equipo
app.delete('/api/equipos/:id', (req, res) => {
  const id = req.params.id;

  fs.readFile(DATA_PATH, 'utf8', (err, data) => {
    if (err) return res.status(500).send("Error leyendo datos");

    let equipos = JSON.parse(data);
    const nuevos = equipos.filter(eq => eq.id !== id);

    fs.writeFile(DATA_PATH, JSON.stringify(nuevos, null, 2), err => {
      if (err) return res.status(500).send("Error eliminando equipo");
      res.sendStatus(200);
    });
  });
});

app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});
