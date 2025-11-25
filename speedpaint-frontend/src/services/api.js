const API_URL = "http://localhost:5000"; // твой бэкенд

// Регистрация
export async function registerUser(username, password) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  return res.json();
}

// Логин
export async function loginUser(username, password) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  return res.json();
}

// Добавление раунда / рисунков
export async function addRound(username, img1, img2) {
  const res = await fetch(`${API_URL}/rounds/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, img1, img2 }),
  });

  return res.json();
}

// Получение всех раундов пользователя
export async function getRounds(username) {
  const res = await fetch(`${API_URL}/rounds/${username}`);
  return res.json();
}
