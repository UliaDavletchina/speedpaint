import React, { useRef, useState } from "react";
import axios from "axios";
import Toolbar from "../components/Toolbar";
import Canvas from "../components/Canvas";

function Home({ user }) {
  const [color, setColor] = useState("#000000");
  const [brushSize, setBrushSize] = useState(10);
  const [tool, setTool] = useState("brush");

  const canvasRef = useRef(null);

  const [phase, setPhase] = useState("idle");
  const [timer, setTimer] = useState(30);

  // Храним одновременно File и preview DataURL
  const [img1Temp, setImg1Temp] = useState(null); // { file: File, previewUrl: string }
  const [img2, setImg2] = useState(null);          // { file: File, previewUrl: string }

  const timerIdRef = useRef(null);
  const isDrawingPhase = phase === "p1" || phase === "p2";

  // Старт раунда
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

  // Конец раунда
  const endRound = (playerNumber) => {
    if (!canvasRef.current) return;

    const file = canvasRef.current.getImage(); // File для отправки

    // Создаем DataURL для превью
    const reader = new FileReader();
    reader.onload = (e) => {
      const previewUrl = e.target.result;

      if (playerNumber === 1) {
        setImg1Temp({ file, previewUrl });
        setPhase("between");
      } else {
        setImg2({ file, previewUrl });
        setPhase("results");

        // Отправка на сервер
        const formData = new FormData();
        formData.append("username", user);
        formData.append("img1", img1Temp.file);
        formData.append("img2", file);

        axios
          .post("http://localhost:5000/rounds/add", formData, {
            headers: { "Content-Type": "multipart/form-data" },
          })
          .then((res) => console.log("Round saved:", res.data))
          .catch((err) => console.error("Ошибка при сохранении раунда:", err));
      }
    };

    reader.readAsDataURL(file);
  };

  // Начать заново
  const handleRestart = () => {
    if (timerIdRef.current) {
      clearInterval(timerIdRef.current);
      timerIdRef.current = null;
    }
    setImg1Temp(null);
    setImg2(null);
    setTimer(30);
    setPhase("idle");
    setTool("brush");
    if (canvasRef.current) canvasRef.current.clearCanvas();
  };

  return (
    <div className="game-container">
      {/* Таймер */}
      {isDrawingPhase && (
        <h2 className={`timer ${timer <= 3 ? "warning" : ""}`}>
          {timer} сек
        </h2>
      )}

      {/* Стартовые кнопки */}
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

      {/* Панель инструментов */}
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

      {/* Канвас */}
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

      {/* Финальные результаты */}
      {phase === "results" && (
        <div className="results-container">
          <h2>Результат:</h2>

          <div
            style={{
              display: "flex",
              gap: "40px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <div className="player-result">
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
