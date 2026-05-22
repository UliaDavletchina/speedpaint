const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const multer = require('multer');
const themes = require('../data/themes');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '_' + file.originalname);
  }
});

const upload = multer({ storage });

router.post(
  '/add',
  upload.fields([{ name: 'img1' }, { name: 'img2' }]),
  async (req, res) => {
    try {
      const { username, theme } = req.body;

      if (!username) {
        return res.status(400).json({ error: 'Требуется имя пользователя' });
      }

      const img1 = req.files?.img1
        ? `/uploads/${req.files.img1[0].filename}`
        : null;

      const img2 = req.files?.img2
        ? `/uploads/${req.files.img2[0].filename}`
        : null;

      let score1 = null;
      let score2 = null;
      let winner = null;

      if (req.files?.img1 && req.files?.img2 && theme) {
        try {
          const img1Path = path.join(
            __dirname,
            '../../uploads',
            req.files.img1[0].filename
          );

          const img2Path = path.join(
            __dirname,
            '../../uploads',
            req.files.img2[0].filename
          );

          const mlForm = new FormData();
          mlForm.append('theme', theme);
          mlForm.append('img1', fs.createReadStream(img1Path));
          mlForm.append('img2', fs.createReadStream(img2Path));

          const mlResponse = await axios.post(
            'http://localhost:8000/evaluate',
            mlForm,
            {
              headers: mlForm.getHeaders(),
            }
          );

          score1 = mlResponse.data.score1;
          score2 = mlResponse.data.score2;
          winner = mlResponse.data.winner;
        } catch (mlErr) {
          console.error('ML service error:', mlErr.message);
        }
      }

      const result = await pool.query(
        `INSERT INTO rounds (username, img1, img2, theme, score1, score2, winner)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [username, img1, img2, theme || null, score1, score2, winner]
      );

      res.json({ ok: true, round: result.rows[0] });
    } catch (err) {
      console.error('Upload error:', err);
      res.status(500).json({ error: 'Ошибка сервера' });
    }
  }
);

router.get('/user/:username', async (req, res) => {
  try {
    const { username } = req.params;

    const result = await pool.query(
      'SELECT * FROM rounds WHERE username = $1 ORDER BY id DESC',
      [username]
    );

    res.json({ ok: true, rounds: result.rows });
  } catch (err) {
    console.error('Error getting rounds', err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.get('/theme', (req, res) => {
  const randomTheme = themes[Math.floor(Math.random() * themes.length)];

  res.json({
    ok: true,
    theme: randomTheme
  });
});

module.exports = router;