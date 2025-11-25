import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Login({ setUser }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post("http://localhost:5000/auth/login", { username, password });

      if (res.data.ok) {
        const token = res.data.token;
        localStorage.setItem("user", username);
        localStorage.setItem("token", token);
        setUser(username);
        navigate("/");
      } else {
        alert(res.data.error || "Неверные учетные данные");
      }
    } catch (err) {
      console.error(err);
      alert("Ошибка при подключении к серверу");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h2>Вход</h2>
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Имя"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            type="password"
            placeholder="Пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit">Войти</button>
        </form>
      </div>
    </div>
  );
}

export default Login;
