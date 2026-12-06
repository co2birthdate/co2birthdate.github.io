// The CO₂ cloud mark (redrawn 2026-12-03). The cloud is a union of three circles and a base, drawn
// as an outline layer under a fill layer, so each bump can swell on its own when it "boils" on
// hover/focus (keyframes in styles/globals.css).
import { createElement, type SVGProps } from 'react'

type Shape = ['circle' | 'rect', SVGProps<SVGElement> & { className: string }]

const CLOUD: Shape[] = [
  ['circle', { cx: 9.4, cy: 19.8, r: 5.6, className: 'b1' }],
  ['circle', { cx: 16.6, cy: 14.6, r: 7.8, className: 'b2' }],
  ['circle', { cx: 24.4, cy: 20, r: 5.4, className: 'b3' }],
  ['rect', { x: 9.4, y: 17, width: 15, height: 8.4, className: 'base' }],
]
// letter centres measured in Inter Bold at 6.4 units ("2" as a 4.2-unit subscript)
const LETTERS: [string, number, number, number][] = [['C', 12.94, 22.6, 6.4], ['O', 17.64, 22.6, 6.4], ['2', 21.3, 24, 4.2]]
const BUBBLES: [number, number, number][] = [[11.5, 14, 1.1], [16.6, 9.5, 1.5], [21.5, 13, 1.0], [14, 11, 0.8], [19.2, 10.5, 1.2]]

const Layer = ({ className }: { className: string }) => (
  <g className={className}>
    {CLOUD.map(([tag, props]) => createElement(tag, { key: props.className, ...props }))}
  </g>
)

const LogoMark = () => (
  <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
    <g>
      {BUBBLES.map(([cx, cy, r], i) => <circle key={i} className={`bub bub${i + 1}`} cx={cx} cy={cy} r={r} />)}
    </g>
    <Layer className="mark-outline" />
    <Layer className="mark-fill" />
    {/* one <text> per letter, so each can hop in the wave after the cloud starts to boil */}
    <g className="mark-text">
      {LETTERS.map(([ch, x, y, size], i) => (
        <text key={i} className={`ch ch${i + 1}`} x={x} y={y} fontSize={size} textAnchor="middle">{ch}</text>
      ))}
    </g>
    <g className="mark-puffs"><circle cx="26.6" cy="8.6" r="1.5" /><circle cx="29.4" cy="4.6" r="1.05" /></g>
  </svg>
)

export default LogoMark
