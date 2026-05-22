import React, { useRef, useState, useEffect } from "react";
import axios from "axios";
import Toolbar from "../components/Toolbar";
import Canvas from "../components/Canvas";

function Home({ user }) {
  const [color, setColor] = useState("#000000");
  const [brushSize, setBrushSize] = useState(10);
  const [tool, setTool] = useState("brush");
  const [theme, setTheme] = useState("");

  const canvasRef = useRef(null);

  const [phase, setPhase] = useState("idle");
  const [timer, setTimer] = useState(30);

  const [img1Temp, setImg1Temp] = useState(null);
  const [img2, setImg2] = useState(null);

  const [mlResult, setMlResult] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  const timerIdRef = useRef(null);
  const isDrawingPhase = phase === "p1" || phase === "p2";

  const startForPlayer = (playerNumber) => {
    if (canvasRef.current) canvasRef.current.clearCanvas();

    setTimer(10);
    setPhase(playerNumber === 1 ? "p1" : "p2");

    if (timerIdRef.current) clearInterval(timerIdRef.current);

    const id = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          timerIdRef.current = null;
          endRound(playerNumber);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    timerIdRef.current = id;
  };

  const endRound = (playerNumber) => {
    if (!canvasRef.current) return;

    const file = canvasRef.current.getImage();

    const reader = new FileReader();

    reader.onload = (e) => {
      const previewUrl = e.target.result;

      if (playerNumber === 1) {
        setImg1Temp({ file, previewUrl });
        setPhase("between");
      } else {
        setImg2({ file, previewUrl });
        setPhase("results");

        const formData = new FormData();
        formData.append("username", user);
        formData.append("img1", img1Temp.file);
        formData.append("img2", file);
        formData.append("theme", theme);

        setIsEvaluating(true);
        setMlResult(null);

        axios
          .post("http://localhost:5000/rounds/add", formData, {
            headers: { "Content-Type": "multipart/form-data" },
          })
          .then((res) => {
            console.log("Round saved:", res.data);

            if (res.data.ok && res.data.round) {
              setMlResult({
                score1: res.data.round.score1,
                score2: res.data.round.score2,
                winner: res.data.round.winner,
              });
            }
          })
          .catch((err) => {
            console.error("Ошибка при сохранении раунда:", err);
          })
          .finally(() => {
            setIsEvaluating(false);
          });
      }
    };

    reader.readAsDataURL(file);
  };

  const handleRestart = () => {
    if (timerIdRef.current) {
      clearInterval(timerIdRef.current);
      timerIdRef.current = null;
    }

    setImg1Temp(null);
    setImg2(null);
    setMlResult(null);
    setIsEvaluating(false);
    setTimer(30);
    setPhase("idle");
    setTool("brush");

    if (canvasRef.current) canvasRef.current.clearCanvas();
  };

  useEffect(() => {
    axios
      .get("http://localhost:5000/rounds/theme")
      .then((res) => {
        if (res.data.ok) {
          setTheme(res.data.theme);
        }
      })
      .catch((err) => console.error("Ошибка темы:", err));
  }, []);

  return (
    <div className="game-container">
      {isDrawingPhase && (
        <h2 className={`timer ${timer <= 3 ? "warning" : ""}`}>
          {timer} сек
        </h2>
      )}

      <h2 style={{ textAlign: "center", color: "#5a6fe5" }}>
        Тема: {theme || "Загрузка..."}
      </h2>

      {phase === "idle" && (
        <button className="start-btn" onClick={() => startForPlayer(1)}>
          СТАРТ — Игрок 1
        </button>
      )}

      {phase === "between" && (
        <button
          className="start-btn"
          onClick={() => {
            if (canvasRef.current) canvasRef.current.clearCanvas();
            startForPlayer(2);
          }}
        >
          СТАРТ — Игрок 2
        </button>
      )}

      {isDrawingPhase && (
        <Toolbar
          color={color}
          setColor={setColor}
          brushSize={brushSize}
          setBrushSize={setBrushSize}
          tool={tool}
          setTool={setTool}
          onClear={() => canvasRef.current?.clearCanvas()}
          onSave={() => canvasRef.current?.saveCanvas()}
          onUndo={() => canvasRef.current?.undo()}
          onRedo={() => canvasRef.current?.redo()}
        />
      )}

      {isDrawingPhase && (
        <div className="canvas-wrapper">
          <Canvas
            ref={canvasRef}
            color={color}
            brushSize={brushSize}
            tool={tool}
          />
        </div>
      )}

      {phase === "results" && (
        <div className="results-container">
          <h2 style={{ marginBottom: "30px" }}>Результат:</h2>

          {isEvaluating && (
            <div
              style={{
                marginBottom: "20px",
                padding: "15px",
                borderRadius: "14px",
                background: "#ffffff",
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                textAlign: "center",
                color: "#5a6fe5",
                fontWeight: "bold",
              }}
            >
              ИИ оценивает рисунки...
            </div>
          )}

          {!isEvaluating && mlResult && (
            <div
              style={{
                marginBottom: "30px",
                padding: "15px 25px",
                borderRadius: "16px",
                background: "#ffffff",
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                textAlign: "center",
                display: "inline-block",
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontWeight: "bold",
                  color: "#5a6fe5",
                  fontSize: "20px",
                }}
              >
                Победитель:{" "}
                {mlResult.winner === "player1"
                  ? "Игрок 1"
                  : mlResult.winner === "player2"
                    ? "Игрок 2"
                    : "Ничья"}
              </p>
            </div>
          )}

          <div
            style={{
              display: "flex",
              gap: "40px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <div className="player-result">
              {!isEvaluating && mlResult && (
                <p
                  style={{
                    color: "#ff5ca8",
                    fontSize: "24px",
                    fontWeight: "bold",
                    marginBottom: "10px",
                  }}
                >
                  {mlResult.score1 ?? "—"}%
                </p>
              )}

              <h3>Ваш рисунок:</h3>

              {img1Temp && (
                <img
                  src={img1Temp.previewUrl}
                  alt="Player 1"
                  style={{ maxWidth: 200 }}
                />
              )}
            </div>

            <div className="player-result">
              {!isEvaluating && mlResult && (
                <p
                  style={{
                    color: "#ff5ca8",
                    fontSize: "24px",
                    fontWeight: "bold",
                    marginBottom: "10px",
                  }}
                >
                  {mlResult.score2 ?? "—"}%
                </p>
              )}

              <h3>Рисунок соперника:</h3>

              {img2 && (
                <img
                  src={img2.previewUrl}
                  alt="Player 2"
                  style={{ maxWidth: 200 }}
                />
              )}
            </div>
          </div>

          <button
            className="restart-btn"
            onClick={handleRestart}
            style={{ marginTop: "20px" }}
          >
            НАЧАТЬ ЗАНОВО
          </button>
        </div>
      )}
    </div>
  );
}

export default Home;