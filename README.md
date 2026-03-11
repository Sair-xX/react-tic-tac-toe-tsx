# React 三目並べ TSX学習記録

公式チュートリアル（[react.dev/learn/tutorial-tic-tac-toe](https://react.dev/learn/tutorial-tic-tac-toe)）をベースに、JSXからTSXへの移行を通してTypeScriptとReactを深く理解することを目的とした学習プロジェクト。

---

## 学習の進め方

- コードはコピペ禁止、すべて手打ち
- 各ステップで確認質問に答えてから次へ進む
- 「なぜそう書くのか」を自分の言葉で説明できるまで深掘りする

---

## Steps 1〜9：三目並べの実装（JSX）

公式チュートリアルに沿って以下のコンポーネントを実装した。

- **Square**：1マスを表すコンポーネント
- **Board**：9マスのボードと手番・勝者判定を担当
- **Game**：履歴管理とタイムトラベル機能を担当

### 主な学び
- `useState` はコンポーネントの中にしか書けない
- `onClick` には関数の**参照**を渡す（呼び出しではない）
- stateのリフトアップ：親が状態を持ち、子にcallback propsで変更手段を渡す
- `calculateWinner` のような純粋関数はコンポーネントの外に書く

---

## TSX化：TypeScriptによる型付け

JSXで完成したコードに型を追加し、`App.jsx` → `App.tsx` へ移行した。

---

### Step T-1：型エイリアスの定義

```ts
type SquareValue = 'X' | 'O' | null;
```

#### 気づき・学び

- `string` を使うと `'Z'` や `'hello'` など不正な値も許可されてしまう
- **リテラル型**を使うことで、入り得る値を `'X'` か `'O'` か `null` の3つだけに限定できる
- 型エイリアス（`type`）は「既存の型では表現しきれない、より具体的なカスタムルールを自分で定義する」ためにある
- `interface` はオブジェクトの形を定義するもの、`type` はあらゆる型に名前をつけられるより広い概念

---

### Step T-2：Square コンポーネントの型付け

```ts
interface SquareProps {
  value: SquareValue;
  onSquareClick: () => void;
}

function Square({ value, onSquareClick }: SquareProps) { ... }
```

#### 気づき・学び

- TypeScriptの型注釈は**引数のカッコの後ろ**に書く：`{ value, onSquareClick }: SquareProps`
- `handleClick(i)` は引数を持つが、Squareに渡すときは `() => handleClick(0)` という形で `i` を具体的な値に焼き込んでいる
- Square側から見ると「引数なしの関数」として受け取るため、`() => void` が正しい
- これは**クロージャ**の仕組みで、Squareは中身が何かを知らなくていい

---

### Step T-3：calculateWinner の型付け

```ts
function calculateWinner(squares: SquareValue[]): SquareValue { ... }
```

#### 気づき・学び

- TypeScriptで配列の型は `要素の型[]` という形で書く（例：`SquareValue[]`）
- `Javaの List<T>` とは書き方が違う
- 戻り値は「勝者の文字列 or null」なので、そのまま `SquareValue` が使える

---

### Step T-4：Board コンポーネントの型付け

```ts
interface BoardProps {
  xIsNext: boolean;
  squares: SquareValue[];
  onPlay: (nextSquares: SquareValue[]) => void;
}

function Board({ xIsNext, squares, onPlay }: BoardProps) { ... }
```

#### 気づき・学び

- 関数の型は `(引数名: 型) => 戻り値の型` という形で書く
- `onPlay` は `handlePlay` の別名として渡されている
- `Board` の中で `onPlay(newSquares)` を呼ぶと、実際には `Game` の `handlePlay(newSquares)` が実行される
- これがstateリフトアップの核心：**子は親の関数を「名前も知らずに」呼べる**

---

### Step T-5：useState へのジェネリクス適用

```ts
const [history, setHistory] = useState<SquareValue[][]>([Array(9).fill(null)]);
```

#### 気づき・学び

- `history` は「SquareValueの配列（=1ボード分）」の配列なので `SquareValue[][]`
- `useState<型>()` というジェネリクスの書き方でstateの型を明示できる

---

### Step T-6：内部関数の型付け

```ts
function handleClick(i: number): void { ... }   // Board内
function handlePlay(nextSquares: SquareValue[]): void { ... }  // Game内
function jumpTo(move: number): void { ... }      // Game内
```

#### 気づき・学び

- **「どこで呼ばれているか」を見ると引数の型がわかる**
- **「何をreturnしているか」を見ると戻り値の型がわかる**
- これは型付けだけでなく、他人のコードを読むときにも使える本質的なスキル
- `jumpTo` の `move` は `history.map((squares, move) => ...)` の第2引数（インデックス）なので `number`

---

## 最終的なコードの型構成まとめ

| 対象 | 型 |
|---|---|
| 1マスの値 | `type SquareValue = 'X' \| 'O' \| null` |
| Squareのprops | `interface SquareProps` |
| calculateWinnerの引数 | `SquareValue[]` |
| calculateWinnerの戻り値 | `SquareValue` |
| Boardのprops | `interface BoardProps` |
| historyのstate | `SquareValue[][]` |
| handleClick, jumpToの引数 | `number` |
| handlePlayの引数 | `SquareValue[]` |

---

## 全体を通した気づき

- TypeScriptの型を考えるときは「どこで使われているか」「どこで呼ばれているか」を追うのが近道
- `string` より `'X' | 'O'` の方が厳密で安全。型は「広く許可する」より「狭く限定する」方がバグを防ぎやすい
- JSXで理解したコンポーネント設計の考え方（単一責任、リフトアップ）はTSXでも変わらない。型はその設計をより明文化してくれるもの