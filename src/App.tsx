// Reactのフックをインポート（{}で特定のものだけ選ぶ）
import { useState } from 'react';

//限定的な値だけ入れる部分には型エイリアスを作成
type SquareValue = "X"|"O"|null;


//Squareコンポーネントが受け取るpropsのインターフェイスを設定 ⇨行数指定
interface SquareProps{
  value:SquareValue;
  onSquareClick:()=>void;
}


// 1マスを表すコンポーネント
// valueとonSquareClickをpropsとして受け取る
function Square({ value, onSquareClick }:SquareProps) {
  return <button onClick={onSquareClick}>{value}</button>;
}

// 勝者を判定する純粋関数
// stateやpropsに依存しないのでコンポーネントの外に書く
function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8], // 横
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8], // 縦
    [0, 4, 8],
    [2, 4, 6], // 斜め
  ];

  for (let i = 0; i < lines.length; i++) {
    let [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}

// 9マスのボードを表すコンポーネント
// xIsNext・squares・onPlayをGameから受け取る
function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    // 勝者決定済み or マス埋まり済みなら無視
    if (calculateWinner(squares) || squares[i]) return;

    const newSquares = squares.slice();
    newSquares[i] = xIsNext ? 'X' : 'O';
    onPlay(newSquares);
  }

  const winner = calculateWinner(squares);
  const status = winner ? '勝者' + winner : '次の手番';

  return (
    <>
      <div>{status}</div>
      <div>
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>
      <div>
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>
      <div>
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}

// ゲーム全体を管理するコンポーネント
// 手番の履歴とタイムトラベルを担当
export default function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    // 現在地より未来の履歴を切り捨てて新しい手を追加
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(move) {
    setCurrentMove(move);
  }

  return (
    <>
      <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      <ol>
        {history.map((squares, move) => {
          const description =
            move === 0 ? 'ゲームの最初に戻る' : `手番#${move}に戻る`;
          return (
            <li key={move}>
              <button onClick={() => jumpTo(move)}>{description}</button>
            </li>
          );
        })}
      </ol>
    </>
  );
}

