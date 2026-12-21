import { useState, type PointerEvent } from 'react';

interface LetterSpec {
  id: string;
  char: string;
  x: number;
  path: string;
  nodes: [number, number][];
}

// Clean architectural geometric strokes for C-U-Q-U-I (1000 x 190 viewBox)
const LETTERS: LetterSpec[] = [
  {
    id: 'C',
    char: 'C',
    x: 20,
    path: 'M 152 38 L 152 20 L 20 20 L 20 170 L 152 170 L 152 152 L 42 152 L 42 38 Z',
    nodes: [
      [20, 20],
      [152, 20],
      [20, 170],
      [152, 170],
    ],
  },
  {
    id: 'U1',
    char: 'U',
    x: 215,
    path: 'M 20 20 L 42 20 L 42 150 L 130 150 L 130 20 L 152 20 L 152 170 L 20 170 Z',
    nodes: [
      [20, 20],
      [152, 20],
      [20, 170],
      [152, 170],
    ],
  },
  {
    id: 'Q',
    char: 'Q',
    x: 410,
    path: 'M 20 20 L 160 20 L 160 148 L 178 168 L 160 180 L 140 160 L 140 170 L 20 170 Z M 42 40 L 42 150 L 138 150 L 138 40 Z',
    nodes: [
      [20, 20],
      [160, 20],
      [20, 170],
      [178, 168],
    ],
  },
  {
    id: 'U2',
    char: 'U',
    x: 618,
    path: 'M 20 20 L 42 20 L 42 150 L 130 150 L 130 20 L 152 20 L 152 170 L 20 170 Z',
    nodes: [
      [20, 20],
      [152, 20],
      [20, 170],
      [152, 170],
    ],
  },
  {
    id: 'I',
    char: 'I',
    x: 816,
    path: 'M 20 20 L 150 20 L 150 40 L 96 40 L 96 150 L 150 150 L 150 170 L 20 170 L 20 150 L 74 150 L 74 40 L 20 40 Z',
    nodes: [
      [20, 20],
      [150, 20],
      [20, 170],
      [150, 170],
    ],
  },
];

export function BlueprintWordmark({ geckoVersion = '162.0' }: { geckoVersion?: string }) {
  const [offsets, setOffsets] = useState<Record<string, { dx: number; dy: number }>>({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{
    id: string;
    startX: number;
    startY: number;
    origDx: number;
    origDy: number;
  } | null>(null);

  const onPointerDown = (id: string, e: PointerEvent<SVGGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const cur = offsets[id] ?? { dx: 0, dy: 0 };
    setActiveId(id);
    setDragState({ id, startX: e.clientX, startY: e.clientY, origDx: cur.dx, origDy: cur.dy });
  };

  const onPointerMove = (e: PointerEvent<SVGGElement>) => {
    if (!dragState) return;
    const dx = Math.max(-44, Math.min(44, dragState.origDx + (e.clientX - dragState.startX) * 0.65));
    const dy = Math.max(-24, Math.min(24, dragState.origDy + (e.clientY - dragState.startY) * 0.65));
    setOffsets((prev) => ({ ...prev, [dragState.id]: { dx, dy } }));
  };

  const onPointerUp = () => {
    setDragState(null);
  };

  const hasMoved = Object.values(offsets).some((o) => Math.abs(o.dx) > 1 || Math.abs(o.dy) > 1);

  return (
    <div className="blueprint-wrap">
      <svg
        viewBox="0 0 1000 198"
        className="blueprint-svg"
        role="img"
        aria-label="Interactive architectural CUQUI wordmark. Drag any letter to shift its coordinates."
      >
        <defs>
          <pattern id="cuqui-hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(246, 243, 236, 0.14)" strokeWidth="1" />
          </pattern>
          <pattern
            id="cuqui-hatch-active"
            width="8"
            height="8"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(218, 154, 99, 0.34)" strokeWidth="1" />
          </pattern>
        </defs>

        <line x1="0" y1="20" x2="1000" y2="20" stroke="rgba(246, 243, 236, 0.08)" strokeDasharray="4 6" />
        <line x1="0" y1="170" x2="1000" y2="170" stroke="rgba(246, 243, 236, 0.08)" strokeDasharray="4 6" />

        {LETTERS.map((letter) => {
          const offset = offsets[letter.id] ?? { dx: 0, dy: 0 };
          const highlighted = activeId === letter.id;
          return (
            <g
              key={letter.id}
              transform={`translate(${letter.x + offset.dx}, ${offset.dy})`}
              style={{ cursor: dragState?.id === letter.id ? 'grabbing' : 'grab' }}
              onMouseEnter={() => setActiveId(letter.id)}
              onMouseLeave={() => !dragState && setActiveId(null)}
              onPointerDown={(e) => onPointerDown(letter.id, e)}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onDoubleClick={() => setOffsets({})}
            >
              <path
                d={letter.path}
                fillRule="evenodd"
                fill={highlighted ? 'url(#cuqui-hatch-active)' : 'url(#cuqui-hatch)'}
                stroke={highlighted ? '#da9a63' : 'rgba(246, 243, 236, 0.36)'}
                strokeWidth={highlighted ? 1.5 : 1}
              />
              {letter.nodes.map(([nx, ny], idx) => (
                <rect
                  key={idx}
                  x={nx - 2.5}
                  y={ny - 2.5}
                  width={5}
                  height={5}
                  fill={highlighted ? '#da9a63' : '#17181d'}
                  stroke={highlighted ? '#da9a63' : 'rgba(246, 243, 236, 0.55)'}
                  strokeWidth={1}
                />
              ))}
            </g>
          );
        })}
      </svg>

      <div className="blueprint-hint">
        <span>Drag any letter to shift drafting coordinates · Double-click to align</span>
        {hasMoved ? (
          <button
            type="button"
            onClick={() => setOffsets({})}
            style={{ color: '#da9a63', fontFamily: 'var(--font-mono)', fontSize: 11 }}
          >
            Reset alignment
          </button>
        ) : (
          <span>GECKO {geckoVersion} · RUST CUQUI-CORE · MPL-2.0</span>
        )}
      </div>
    </div>
  );
}
