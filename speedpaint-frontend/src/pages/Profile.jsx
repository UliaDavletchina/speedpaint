import React, { useEffect, useState } from "react";
import axios from "axios";

function Profile({ user }) {
  const [rounds, setRounds] = useState([]);

  useEffect(() => {
    if (!user) return;

    axios
      .get(`http://localhost:5000/rounds/user/${user}`)
      .then((res) => {
        if (res.data.ok) {
          // Фильтруем только карточки с четными ID
          const evenRounds = res.data.rounds.filter(round => {
            const isEven = round.id % 2 === 0;
            console.log(`Round ${round.id} - even: ${isEven}`);
            return isEven;
          });

          // Сортируем по дате (новые первыми)
          const sortedRounds = evenRounds.sort((a, b) =>
            new Date(b.date) - new Date(a.date)
          );

          console.log(`✅ Showing ${sortedRounds.length} rounds with even IDs`);
          setRounds(sortedRounds);
        }
      })
      .catch(console.error);
  }, [user]);

  return (
    <div className="auth-page" style={{ padding: "20px" }}>
      <div className="profile-container">
        <h2 style={{ color: "#5a6fe5", marginBottom: "15px" }}>
          Профиль: {user}
        </h2>

        <h3 style={{ marginBottom: "30px" }}>Мои рисунки:</h3>

        {rounds.length === 0 ? (
          <p>Нет рисунков.</p>
        ) : (
          <div
            className="profile-drawings"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, 200px)",
              gap: "40px",
              justifyContent: "center",
            }}
          >
            {rounds.map((r) => (
              <div
                key={r.id}
                className="drawing-card"
                style={{
                  border: "1px solid #ccc",
                  padding: "8px",
                  borderRadius: "12px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  background: "#fff",
                  position: "relative"
                }}
              >
                <p
                  style={{
                    fontSize: "12px",
                    margin: "5px 0 10px 0",
                    textAlign: "center",
                    fontWeight: "500",
                    color: "#333",
                  }}
                >
                  Раунд: {new Date(r.created_at).toLocaleString()}
                </p>

                <p
                  style={{
                    textAlign: "center",
                    fontWeight: "bold",
                    color: "#8b5cf6",
                    marginBottom: "14px",
                    fontSize: "20px"
                  }}
                >
                  Тема: {r.theme || "—"}
                </p>

                <p
                  style={{
                    fontSize: "11px",
                    textAlign: "center",
                    color: "#5a6fe5",
                    fontWeight: 600,
                    marginBottom: "4px",
                  }}
                >
                  Мой рисунок
                </p>

                <img
                  src={`http://localhost:5000${r.img1}`}
                  alt="img1"
                  style={{
                    width: "100%",
                    borderRadius: "8px",
                    boxShadow: "0 4px 8px rgba(0,0,0,0.05)",
                  }}
                />

                <p
                  style={{
                    textAlign: "center",
                    fontSize: "14px",
                    marginTop: "8px",
                    marginBottom: "18px",
                    color: "#333",
                  }}
                >
                  Проценты: <b>{r.score1 ?? "—"}%</b>
                </p>

                <p
                  style={{
                    fontSize: "11px",
                    textAlign: "center",
                    color: "#ff9ac9",
                    fontWeight: 600,
                    marginTop: "10px",
                    marginBottom: "4px",
                  }}
                >
                  Рисунок соперника
                </p>

                <img
                  src={`http://localhost:5000${r.img2}`}
                  alt="img2"
                  style={{
                    width: "100%",
                    borderRadius: "8px",
                    boxShadow: "0 4px 8px rgba(0,0,0,0.05)",
                  }}
                />

                <p
                  style={{
                    textAlign: "center",
                    fontSize: "14px",
                    marginTop: "8px",
                    marginBottom: "18px",
                    color: "#333",
                  }}
                >
                  Проценты: <b>{r.score2 ?? "—"}%</b>
                </p>

                <p
                  style={{
                    margin: "6px 0 0 0",
                    fontWeight: "bold",
                    color: "#5a6fe5",
                    textAlign: "center",
                    background: "#f5f3ff",
                    padding: "8px",
                    borderRadius: "10px",
                  }}
                >
                  Победитель:{" "}
                  {r.winner === "player1"
                    ? "Игрок 1"
                    : r.winner === "player2"
                      ? "Игрок 2"
                      : r.winner === "draw"
                        ? "Ничья"
                        : "—"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;