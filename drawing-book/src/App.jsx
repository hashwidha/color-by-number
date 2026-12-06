import { useState, useEffect } from "react";
import { pictures } from "./services/pictures";
import "./App.css";

function App() {
  const [picIndex, setPicIndex] = useState(0);
  const [selected, setSelected] = useState(1);
  const [filled, setFilled] = useState([]);
  const [showHint, setShowHint] = useState(false);
  const [wrongCell, setWrongCell] = useState(null);

  const pic = pictures[picIndex];
  const cells = pic.grid.join("").split("").map(Number);
  const cols = pic.grid[0].length;
  const total = cells.length;
  const done = filled.filter((f) => f).length;

  // load saved progress when the picture changes
  useEffect(() => {
    const saved = localStorage.getItem("cbn-" + pic.id);
    if (saved) {
      setFilled(JSON.parse(saved));
    } else {
      setFilled(Array(total).fill(false));
    }
    setSelected(1);
    setShowHint(false);
  }, [picIndex]);

  // save progress
  useEffect(() => {
    if (filled.length === 0) return;
    localStorage.setItem("cbn-" + pic.id, JSON.stringify(filled));
  }, [filled]);

  function handleClick(i) {
    if (filled[i]) return;

    if (cells[i] === selected) {
      const newFilled = [...filled];
      newFilled[i] = true;
      setFilled(newFilled);
    } else {
      setWrongCell(i);
      setTimeout(() => setWrongCell(null), 400);
    }
  }

  function cellsLeft(num) {
    let count = 0;
    cells.forEach((n, i) => {
      if (n === num && !filled[i]) count++;
    });
    return count;
  }

  function startOver() {
    setFilled(Array(total).fill(false));
  }

  return (
    <div className="app">
      <h1>Color by number</h1>

      <div className="pictures">
        {pictures.map((p, i) => (
          <button
            key={p.id}
            className={i === picIndex ? "tab active" : "tab"}
            onClick={() => setPicIndex(i)}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div
        className="board"
        style={{ gridTemplateColumns: "repeat(" + cols + ", 1fr)" }}
      >
        {cells.map((number, i) => {
          let className = "cell";
          if (showHint && !filled[i] && number === selected) className += " hint";
          if (wrongCell === i) className += " wrong";

          return (
            <button
              key={i}
              className={className}
              style={{ background: filled[i] ? pic.palette[number] : "" }}
              onClick={() => handleClick(i)}
            >
              {filled[i] ? "" : number}
            </button>
          );
        })}
      </div>

      <div className="palette">
        {Object.keys(pic.palette).map((num) => (
          <button
            key={num}
            className={Number(num) === selected ? "swatch selected" : "swatch"}
            style={{ background: pic.palette[num] }}
            onClick={() => setSelected(Number(num))}
          >
            <b>{num}</b>
            <small>{cellsLeft(Number(num))} left</small>
          </button>
        ))}
      </div>

      <div className="progress">
        <div className="progress-fill" style={{ width: (done / total) * 100 + "%" }}></div>
      </div>
      <p>
        {done === total
          ? "Finished! Pick another picture or start over."
          : done + " of " + total + " cells coloured"}
      </p>

      <div className="actions">
        <button onClick={() => setShowHint(!showHint)}>
          {showHint ? "Hide hint" : "Show hint"}
        </button>
        <button onClick={startOver}>Start over</button>
      </div>
    </div>
  );
}

export default App;
