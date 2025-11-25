const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const fs = require("fs");
const path = require("path");
const multer = require("multer");

// Настройки multer (куда сохранять)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname);
  }
});

const upload = multer({ storage });

// POST /rounds/add — сохраняем img1 и img2 как файлы
router.post('/add', upload.fields([{ name: "img1" }, { name: "img2" }]), async (req, res) => {
  try {
    const { username } = req.body;

    if (!username) {
      return res.status(400).json({ error: "Username required" });
    }

    const img1 = req.files.img1 ? `/uploads/${req.files.img1[0].filename}` : null;
    const img2 = req.files.img2 ? `/uploads/${req.files.img2[0].filename}` : null;

    const result = await pool.query(
      "INSERT INTO rounds (username, img1, img2) VALUES ($1, $2, $3) RETURNING *",
      [username, img1, img2]
    );

    res.json({ ok: true, round: result.rows[0] });

  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /rounds/user/:username — рисунки пользователя
router.get("/user/:username", async (req, res) => {
  try {
    const { username } = req.params;

    const result = await pool.query(
      "SELECT * FROM rounds WHERE username = $1 ORDER BY id DESC",
      [username]
    );

    res.json({ ok: true, rounds: result.rows });
  } catch (err) {
    console.error("Error getting rounds", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
