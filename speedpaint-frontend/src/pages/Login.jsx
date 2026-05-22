import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Login({ setUser }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await axios.post("http://localhost:5000/auth/login", {
        username,
        password,
      });

      if (res.data.ok) {
        localStorage.setItem("user", res.data.user.username);
        localStorage.setItem("token", res.data.token);
        setUser(res.data.user.username);
        navigate("/");
      }
    } catch (err) {
      if (err.response) {
        setError(err.response.data.error || "Ошибка входа");
      } else {
        setError("Ошибка при подключении к серверу");
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h2>Вход</h2>

        {error && (
          <p style={{ color: "red", marginBottom: "10px" }}>
            {error}
          </p>
        )}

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