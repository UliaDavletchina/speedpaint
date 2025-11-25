import React from 'react';

function Toolbar({
  color,
  setColor,
  brushSize,
  setBrushSize,
  tool,
  setTool,
  onClear,
  onSave,
  onUndo,
  onRedo
}) {
  return (
    <div className="toolbar" style={{ marginBottom: '10px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
      <label>
        Размер кисти:
        <input
          type="range"
          min="1"
          max="50"
          value={brushSize}
          onChange={(e) => setBrushSize(Number(e.target.value))}
          style={{ marginLeft: '5px' }}
        />
      </label>

      <label>
        Цвет:
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          disabled={tool === 'eraser'}
          style={{ marginLeft: '5px' }}
        />
      </label>

      <button onClick={() => setTool(tool === 'brush' ? 'eraser' : 'brush')}>
        {tool === 'brush' ? 'Ластик' : 'Кисть'}
      </button>

      <button onClick={onUndo}>Шаг назад</button>
      <button onClick={onRedo}>Шаг вперед</button>
      <button onClick={onClear}>Очистить холст</button>
      <button onClick={onSave}>Сохранить</button>
    </div>
  );
}

export default Toolbar;
