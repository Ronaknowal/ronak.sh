import './tree-labs.css';

const expressionNodes = [
  { id: "product", label: "×", x: 180, y: 30, operation: true },
  { id: "sum", label: "+", x: 90, y: 106, operation: true },
  { id: "difference", label: "−", x: 270, y: 106, operation: true },
  { id: "two", label: "2", x: 35, y: 188 },
  { id: "three", label: "3", x: 145, y: 188 },
  { id: "nine", label: "9", x: 215, y: 188 },
  { id: "four", label: "4", x: 325, y: 188 },
];
const expressionEdges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];

export default function ExpressionTreeFigure() {
  return <figure className="tree-figure">
    <svg className="tree-expression" viewBox="0 0 360 222" role="img" aria-label="Expression tree: multiplication at the root; its left child adds the leaves 2 and 3, its right child subtracts 4 from 9">
      {expressionEdges.map(([from, to]) => <line key={`${from}-${to}`} x1={expressionNodes[from].x} y1={expressionNodes[from].y} x2={expressionNodes[to].x} y2={expressionNodes[to].y} stroke="#8f8676" strokeWidth="2" />)}
      {expressionNodes.map(node => <g key={node.id}>
        {node.operation
          ? <circle cx={node.x} cy={node.y} r="24" fill="#2a2418" stroke="#efc469" strokeWidth="2.4" />
          : <rect x={node.x - 22} y={node.y - 22} width="44" height="44" rx="5" fill="#1c1a17" stroke="#a39985" strokeWidth="1.8" />}
        <text x={node.x} y={node.y + 8} textAnchor="middle" fill="#f3eee1" fontSize="23">{node.label}</text>
      </g>)}
    </svg>
    <p className="tree-legend">Amber circles are operations; squares are number leaves. The links record grouping, not sorted-key order.</p>
  </figure>;
}
