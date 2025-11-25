const express = require('express');
const cors = require('cors');
const axios = require('axios');
const pool = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// =============================
// GET noticias
// =============================
app.get('/api/news', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM news ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error obteniendo noticias' });
  }
});

// =============================
// POST noticia nueva
// =============================
app.post('/api/news', async (req, res) => {
  const { title, summary, content, image_url, author } = req.body;

  if (!title)
    return res.status(400).json({ error: 'El título es obligatorio' });

  try {
    const [result] = await pool.query(
      'INSERT INTO news (title, summary, content, image_url, author) VALUES (?, ?, ?, ?, ?)',
      [title, summary, content, image_url, author]
    );

    const [row] = await pool.query('SELECT * FROM news WHERE id = ?', [
      result.insertId,
    ]);

    res.status(201).json(row[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error creando noticia' });
  }
});

// =============================
// CHAT IA con OLLAMA
// =============================
app.post('/api/chat', async (req, res) => {
  const { message } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'El mensaje es obligatorio' });
  }

  try {
    const ollamaResponse = await axios.post('http://localhost:11434/api/chat', {
      model: 'llama3',       // modelo instalado en tu Ollama
      stream: false,
      messages: [
        {
          role: 'system',
          content:
            'Eres un asistente inteligente integrado en el portal de noticias Red Uno News. Responde de forma clara, breve y útil.',
        },
        {
          role: 'user',
          content: message,
        },
      ],
    });

    const reply =
      ollamaResponse.data?.message?.content ||
      'No se recibió respuesta del modelo IA.';

    res.json({ reply });
  } catch (error) {
    console.error('Error al comunicarse con Ollama:', error.message);
    res.status(500).json({ error: 'Error al comunicarse con la IA' });
  }
});

// =============================
const PORT = process.env.PORT || 4000;
app.listen(PORT, () =>
  console.log(`Servidor corriendo en http://localhost:${PORT}`)
);
