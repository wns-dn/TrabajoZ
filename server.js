const express = require('express');
const bodyParser = require('body-parser');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(bodyParser.json());
app.use(cors());

console.log('Iniciando servidor...');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'login',
  password: 'chema123',
  port: 5432,
});

pool.connect()
  .then(() => {
    console.log('Conectado a PostgreSQL');
  });

app.post('/register', async (req, res) => {
  const { usuario, password } = req.body;
  try {
    await pool.query(
      'INSERT INTO "usuarios" (usuario, password) VALUES ($1, $2)',
      [usuario, password]
    );

    res.json({ success: true, message: 'Usuario registrado correctamente' });
  } catch (err) {
    console.error('Error al registrar:', err);
    res.status(500).json({ success: false, message: 'Error al registrar usuario' });
  }
});

app.post('/login', async (req, res) => {
  const { usuario, password } = req.body;
  try {
    const result = await pool.query(
      'SELECT * FROM "usuarios" WHERE usuario=$1',
      [usuario]
    );
    if (result.rows.length === 0) {
      return res.json({ success: false, message: 'Usuario no encontrado' });
    }
    const user = result.rows[0];
    if (password === user.password) {
      return res.json({ success: true, message: 'Login correcto' });
    } else {
      return res.json({ success: false, message: 'Contraseña incorrecta' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error en el servidor' });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);
});

app.get('/tip', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM tips_minecraft ORDER BY RANDOM() LIMIT 1'
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al traer tip' });
  }
});