// Adapted from DriftWall (React Bits, JavaScript + CSS) supplied with the project.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import './DriftWall.css'

const columnFactor = (index, variance) =>
  1 + variance * (((index * 0.6180339887 + 0.35) % 1) * 2 - 1)

export default function DriftWall({
  items, paused, onSelect, columns = 3, speed = 14, variance = 0.32,
  tilt = 5, turn = -8, roll = -11, depth = 65, parallax = 0.42, lift = 32,
}) {
  const container = useRef(null)
  const plane = useRef(null)
  const tracks = useRef([])
  const pointer = useRef({ x: 0, y: 0, column: -1 })
  const [size, setSize] = useState({ width: 800, height: 760 })
  const [visible, setVisible] = useState(false)
  const compact = size.width < 760 && size.height < 530
  const tileWidth = Math.round(size.width * (compact ? 0.343 : 0.397))
  const tileHeight = Math.round(tileWidth * (compact ? 1.08 : 1.14))
  const gap = Math.max(9, Math.round(tileWidth * 0.052))
  const unit = tileHeight + gap

  useLayoutEffect(() => {
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ width, height })
    })
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    resize.observe(container.current)
    observer.observe(container.current)
    return () => { resize.disconnect(); observer.disconnect() }
  }, [])

  const columnItems = useMemo(() => {
    const cols = Array.from({ length: columns }, () => [])
    items.forEach((item, i) => cols[i % columns].push(item))
    return cols
  }, [items, columns])

  // Position the first row in relation to the centre, independent of copy count.
  const columnMeta = useMemo(() => columnItems.map((col, i) => {
    const length = col.length * unit
    const offset = unit * [0.46, 0.9, 0.44][i % 3] - size.height * 0.24
    return {
      length, copies: Math.ceil(size.height * 1.7 / length) + 1,
      speed: (i % 2 ? -1 : 1) * speed * columnFactor(i, variance),
      offset: (offset + length) % length, velocity: 0,
    }
  }), [columnItems, unit, size.height, speed, variance])

  useLayoutEffect(() => {
    let frame, last, x = 0, y = 0
    const running = !paused && visible
    const animate = ts => {
      const dt = Math.min(0.05, (ts - (last ?? ts)) / 1000)
      last = ts
      const damp = 1 - Math.exp(-dt / 0.12)
      x += (pointer.current.x * parallax * 8 - x) * damp
      y += (-pointer.current.y * parallax * 8 - y) * damp
      plane.current.style.transform = `translate(-50%, -50%) rotateX(${tilt + y}deg)
        rotateY(${turn + x}deg) rotateZ(${roll}deg) translateZ(${-depth}px)`
      columnMeta.forEach((meta, i) => {
        const target = pointer.current.column === i ? 0 : meta.speed
        const ease = 1 - Math.exp(-dt / (target ? 0.28 : 0.16))
        meta.velocity += (target - meta.velocity) * ease
        meta.offset = (meta.offset + meta.velocity * dt + meta.length) % meta.length
        tracks.current[i].style.transform = `translate3d(0, ${-meta.offset}px, 0)`
      })
      if (running) frame = requestAnimationFrame(animate)
    }
    animate(performance.now())
    return () => cancelAnimationFrame(frame)
  }, [columnMeta, paused, visible, tilt, turn, roll, depth, parallax])

  function move(event) {
    if (event.pointerType !== 'mouse' || paused) return
    const rect = container.current.getBoundingClientRect()
    pointer.current = {
      x: (event.clientX - rect.left) / rect.width - 0.5,
      y: (event.clientY - rect.top) / rect.height - 0.5,
      column: Number(event.target.closest('[data-col]')?.dataset.col ?? -1),
    }
  }

  // The non-repeating, keyboard-accessible gallery provides the same actions.
  return (
    <div className="drift-wall" ref={container} aria-hidden="true" onPointerMove={move}
      onPointerLeave={() => { pointer.current = { x: 0, y: 0, column: -1 } }}
      style={{ '--tile': tileWidth + 'px', '--unit': unit + 'px', '--gap': gap + 'px', '--lift': lift + 'px' }}>
      <div ref={plane} className="drift-wall__plane">
        {columnItems.map((col, i) => (
          <div className="drift-wall__col" key={i} data-col={i}>
            <div className="drift-wall__track" ref={el => { tracks.current[i] = el }}>
              {Array.from({ length: columnMeta[i].copies }, (_, copy) =>
                col.map(item => (
                  <div className="drift-wall__tile" key={copy + item.id} onClick={() => onSelect(item)}>
                    <span className="drift-wall__inner">
                      <img src={item.image} alt="" draggable="false" decoding="async" />
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
