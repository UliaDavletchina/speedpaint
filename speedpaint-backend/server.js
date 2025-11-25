const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./src/routes/authRoutes'); // путь к твоему роуту
const roundsRoutes = require('./src/routes/roundsRoutes'); // если есть

const app = express();

app.use(cors());
app.use(express.json()); // обязательно до роутов!
app.use('/uploads', express.static('uploads'));

// подключение роутов
app.use('/auth', authRoutes);
app.use('/rounds', roundsRoutes); // если есть, иначе можно убрать

// тест базового запроса
app.get('/', (req, res) => {
  res.json({ ok: true, msg: 'Backend running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
