import React from 'react';

function ColorPicker({ color, setColor }) {
  return (
    <div className="color-picker">
      <label>
        Color:
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
        />
      </label>
    </div>
  );
}

export default ColorPicker;
