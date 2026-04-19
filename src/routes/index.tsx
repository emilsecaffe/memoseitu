import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect, useRef, useCallback } from 'react'

export const Route = createFileRoute('/')({
  component: MemoSeiTu,
})

const LOGO_URL = 'https://i.ibb.co/hJJ2dqRh/1.jpg'

const PRODS = [
  { n: 'Sei Tu', url: 'https://i.ibb.co/hJJ2dqRh/1.jpg', id: 0 },
  { n: 'Giovi Carita Frutilla', url: 'https://i.ibb.co/pv80t685/3.jpg', id: 1 },
  { n: 'Seichoc', url: 'https://i.ibb.co/fdwnprGV/4.jpg', id: 2 },
  { n: 'Seibom Dubai', url: 'https://i.ibb.co/MkyczW9g/5.jpg', id: 3 },
  { n: 'Bomboncito americana', url: 'https://i.ibb.co/mZ9QGjN/6.jpg', id: 4 },
  { n: 'Delivery', url: 'https://i.ibb.co/JRSYBMgH/7.jpg', id: 5 },
  { n: 'Cono', url: 'https://i.ibb.co/YBsmDLvd/8.jpg', id: 6 },
  { n: 'Cono 2', url: 'https://i.ibb.co/pBXcjWsQ/9.jpg', id: 7 },
  { n: 'Frisky', url: 'https://i.ibb.co/0pgvsrXh/10.jpg', id: 8 },
  { n: 'Palito de agua Uva', url: 'https://i.ibb.co/20vcQqBr/11.jpg', id: 9 },
  { n: 'FrutiFrozen', url: 'https://i.ibb.co/bMFPkzk9/13.jpg', id: 10 },
  { n: 'Carita Giovi Chocolate', url: 'https://i.ibb.co/7dzSRSsb/14.jpg', id: 11 },
  { n: 'Cono Tu', url: 'https://i.ibb.co/XZgcj94Y/15.jpg', id: 12 },
  { n: 'Copa Helada Cookies', url: 'https://i.ibb.co/S7NCMmnv/16.jpg', id: 13 },
  { n: 'Palito Funcional', url: 'https://i.ibb.co/VYhsb2sL/17.jpg', id: 14 },
  { n: 'Escoces Pistacho', url: 'https://i.ibb.co/xq3cJL9F/18.jpg', id: 15 },
  { n: 'Pote Dubai', url: 'https://i.ibb.co/WWgtBpcb/19.jpg', id: 16 },
  { n: 'Giovi Carita Mundial', url: 'https://i.ibb.co/fz1gkvX9/2.jpg', id: 17 },
  { n: 'Logo', url: 'https://i.ibb.co/hJJ2dqRh/1.jpg', id: 18 },
]

const LVLS = [
  { nm: 'Fácil', pairs: 3, cols: 4, time: 120, desc: '6 tarjetas · 2:00' },
  { nm: 'Normal', pairs: 4, cols: 4, time: 100, desc: '8 tarjetas · 1:40' },
  { nm: 'Medio', pairs: 6, cols: 5, time: 90, desc: '12 tarjetas · 1:30' },
  { nm: 'Difícil', pairs: 8, cols: 6, time: 75, desc: '16 tarjetas · 1:15' },
  { nm: 'Experto', pairs: 10, cols: 6, time: 60, desc: '20 tarjetas · 1:00' },
]

type Screen = 'start' | 'game'

interface Card {
  n: string
  url: string
  id: number
  ci: number
  fp: boolean
  mp: boolean
}

interface OverlayState {
  show: boolean
  won: boolean
  stars: string
  title: string
  sub: string
  showNext: boolean
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function MemoSeiTu() {
  const [screen, setScreen] = useState<Screen>('start')
  const [selLvl, setSelLvl] = useState(0)
  const [cards, setCards] = useState<Card[]>([])
  const [timeLeft, setTimeLeft] = useState(0)
  const [moves, setMoves] = useState(0)
  const [matched, setMatched] = useState(0)
  const [overlay, setOverlay] = useState<OverlayState>({
    show: false,
    won: false,
    stars: '',
    title: '',
    sub: '',
    showNext: false,
  })

  const flippedRef = useRef<number[]>([])
  const lockedRef = useRef(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const timeLeftRef = useRef(0)
  const matchedRef = useRef(0)
  const movesRef = useRef(0)
  const selLvlRef = useRef(0)

  const endGame = useCallback((won: boolean, currentMoves: number, currentMatched: number, currentTimeLeft: number, lvlIndex: number) => {
    const lv = LVLS[lvlIndex]
    let stars = ''
    let sub = ''
    if (won) {
      const r = currentMoves / lv.pairs
      const s = r < 1.6 ? 3 : r < 2.5 ? 2 : 1
      stars = '⭐'.repeat(s) + '☆'.repeat(3 - s)
      sub = `${currentMoves} movimientos · ${lv.time - currentTimeLeft}s · Nivel ${lvlIndex + 1}`
    } else {
      sub = `Encontraste ${currentMatched} de ${lv.pairs} pares. ¡No te rindas!`
    }
    setOverlay({
      show: true,
      won,
      stars,
      title: won ? '¡Ganaste!' : '¡Tiempo agotado!',
      sub,
      showNext: won && lvlIndex < LVLS.length - 1,
    })
  }, [])

  const startGame = useCallback((lvlIndex?: number) => {
    const idx = lvlIndex !== undefined ? lvlIndex : selLvlRef.current
    selLvlRef.current = idx
    setSelLvl(idx)
    const lv = LVLS[idx]
    const pool = shuffle([...PRODS]).slice(0, lv.pairs)
    const newCards: Card[] = shuffle(
      [...pool, ...pool].map((p, i) => ({ ...p, ci: i, fp: false, mp: false }))
    )

    flippedRef.current = []
    lockedRef.current = false
    matchedRef.current = 0
    movesRef.current = 0
    timeLeftRef.current = lv.time

    setCards(newCards)
    setMoves(0)
    setMatched(0)
    setTimeLeft(lv.time)
    setOverlay(o => ({ ...o, show: false }))
    setScreen('game')

    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      timeLeftRef.current--
      setTimeLeft(timeLeftRef.current)
      if (timeLeftRef.current <= 0) {
        clearInterval(timerRef.current!)
        endGame(false, movesRef.current, matchedRef.current, 0, selLvlRef.current)
      }
    }, 1000)
  }, [endGame])

  const flip = useCallback((i: number) => {
    if (lockedRef.current) return
    setCards(prev => {
      if (prev[i].fp || prev[i].mp) return prev
      if (flippedRef.current.length === 1 && flippedRef.current[0] === i) return prev

      const next = prev.map((c, idx) => idx === i ? { ...c, fp: true } : c)
      flippedRef.current = [...flippedRef.current, i]

      if (flippedRef.current.length === 2) {
        movesRef.current++
        setMoves(movesRef.current)
        lockedRef.current = true
        const [a, b] = flippedRef.current

        if (next[a].id === next[b].id) {
          const matched2 = next.map((c, idx) =>
            idx === a || idx === b ? { ...c, mp: true, fp: true } : c
          )
          flippedRef.current = []
          lockedRef.current = false
          matchedRef.current++
          setMatched(matchedRef.current)
          const lv = LVLS[selLvlRef.current]
          if (matchedRef.current === lv.pairs) {
            clearInterval(timerRef.current!)
            setTimeout(() => {
              endGame(true, movesRef.current, matchedRef.current, timeLeftRef.current, selLvlRef.current)
            }, 500)
          }
          return matched2
        } else {
          setTimeout(() => {
            setCards(c =>
              c.map((card, idx) =>
                idx === a || idx === b ? { ...card, fp: false } : card
              )
            )
            flippedRef.current = []
            lockedRef.current = false
          }, 950)
        }
      }
      return next
    })
  }, [endGame])

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [])

  const lv = LVLS[selLvl]
  const pct = lv ? (timeLeft / lv.time) * 100 : 0
  const timerColor =
    timeLeft > lv.time * 0.5
      ? '#4ade80'
      : timeLeft > lv.time * 0.25
      ? '#facc15'
      : '#f87171'

  return (
    <>
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap");
        .memo-wrap * { box-sizing: border-box; }
        .memo-wrap {
          font-family: "Bebas Neue", sans-serif;
          background: #07101e;
          color: #fff;
          min-height: 100vh;
          overflow-x: hidden;
        }
        .memo-scr {
          display: none;
          min-height: 100vh;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .memo-scr.on { display: flex; }
        .logo-txt { font-size: clamp(34px,8vw,54px); font-weight: 900; letter-spacing: -1px; margin-bottom: 4px; }
        .logo-txt span { color: #00adef; }
        .sub { color: #64748b; font-size: 11px; letter-spacing: 3px; text-transform: uppercase; margin-bottom: 28px; }
        .lvl-grid { display: grid; grid-template-columns: repeat(5,1fr); gap: 10px; max-width: 560px; width: 100%; margin-bottom: 24px; }
        .lbtn { background: #111d2e; border: 2px solid #1e3a52; border-radius: 14px; padding: 14px 6px; cursor: pointer; text-align: center; transition: 0.2s; }
        .lbtn:hover, .lbtn.sel { border-color: #00adef; background: #0d2438; box-shadow: 0 0 14px #00adef33; }
        .lnum { font-size: 26px; font-weight: 900; color: #00adef; }
        .lname { font-size: 11px; font-weight: 700; color: #e2e8f0; margin: 4px 0 2px; }
        .ldesc { font-size: 9px; color: #475569; line-height: 1.4; }
        .play-btn { background: #00adef; color: #000; border: none; border-radius: 50px; padding: 14px 52px; font-size: 17px; font-weight: 900; cursor: pointer; letter-spacing: 1px; transition: 0.15s; box-shadow: 0 0 20px #00adef55; font-family: inherit; }
        .play-btn:hover { transform: scale(1.06); box-shadow: 0 0 30px #00adef88; }
        .hdr { display: flex; justify-content: space-between; align-items: center; width: 100%; max-width: 660px; background: #111d2e; border-radius: 14px; padding: 10px 14px; margin-bottom: 8px; }
        .st { text-align: center; }
        .stl { font-size: 9px; color: #475569; text-transform: uppercase; letter-spacing: 1px; }
        .stv { font-size: 19px; font-weight: 900; color: #e2e8f0; }
        .tbar-w { width: 100%; max-width: 660px; background: #111d2e; border-radius: 4px; height: 7px; margin-bottom: 10px; overflow: hidden; }
        .tbar { height: 100%; transition: width 1s linear, background 0.5s; border-radius: 4px; }
        .memo-grid { display: grid; gap: 7px; width: 100%; max-width: 660px; }
        .card { aspect-ratio: 3/4; cursor: pointer; perspective: 900px; }
        .ci { width: 100%; height: 100%; position: relative; transform-style: preserve-3d; transition: transform 0.42s cubic-bezier(0.4,0,0.2,1); border-radius: 12px; }
        .card.fp .ci, .card.mp .ci { transform: rotateY(180deg); }
        .cb, .cf { position: absolute; width: 100%; height: 100%; backface-visibility: hidden; -webkit-backface-visibility: hidden; border-radius: 12px; display: flex; align-items: center; justify-content: center; overflow: hidden; border: 2px solid #1e3a52; }
        .cb { background: #00adef; }
        .cb img { width: 85%; height: 85%; object-fit: contain; }
        .cf { background: #fff; transform: rotateY(180deg); flex-direction: column; padding: 5px; border-color: #dde; }
        .card.mp .cf { background: #f0fdf4; border-color: #4ade80; box-shadow: 0 0 14px #4ade8055; }
        .cimg { width: 90%; height: 82%; object-fit: contain; }
        .cn { font-size: clamp(7px,1.2vw,10px); color: #334155; text-align: center; font-weight: 700; margin-top: 2px; line-height: 1.2; }
        .home-btn { background: #1e293b; border: none; color: #64748b; border-radius: 8px; padding: 6px 12px; cursor: pointer; font-size: 11px; font-family: inherit; font-weight: 700; }
        .home-btn:hover { color: #e2e8f0; }
        .ov { position: fixed; inset: 0; background: #000d; display: none; align-items: center; justify-content: center; z-index: 99; }
        .ov.on { display: flex; }
        .ovb { background: #111d2e; border-radius: 22px; padding: 36px 30px; text-align: center; max-width: 320px; border: 2px solid #1e3a52; animation: pop 0.3s; }
        @keyframes pop { from { transform: scale(0.85); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .ov-icon { font-size: 60px; }
        .ov-stars { font-size: 28px; letter-spacing: 3px; margin: 8px 0; }
        .ov-title { font-size: 26px; font-weight: 900; color: #e2e8f0; margin-bottom: 6px; }
        .ov-sub { color: #64748b; font-size: 13px; line-height: 1.5; margin-bottom: 22px; }
        .ov-btns { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
        .btn-p { background: #00adef; color: #000; border: none; border-radius: 50px; padding: 11px 22px; font-size: 14px; font-weight: 900; cursor: pointer; font-family: inherit; }
        .btn-s { background: #1e293b; color: #e2e8f0; border: none; border-radius: 50px; padding: 11px 22px; font-size: 14px; font-weight: 700; cursor: pointer; font-family: inherit; }
        @media (max-width: 460px) { .lvl-grid { grid-template-columns: repeat(3,1fr); } }
      `}</style>

      <div className="memo-wrap">
        {/* START SCREEN */}
        <div className={`memo-scr${screen === 'start' ? ' on' : ''}`}>
          <img
            src={LOGO_URL}
            alt="SeiTu"
            style={{ width: 160, height: 160, objectFit: 'contain', marginBottom: 8, filter: 'drop-shadow(0 0 20px #00adef88)' }}
          />
          <div className="logo-txt">Memo<span>SeiTu</span> 🍦</div>
          <div className="sub">Elige tu nivel</div>
          <div className="lvl-grid">
            {LVLS.map((l, i) => (
              <div
                key={i}
                className={`lbtn${selLvl === i ? ' sel' : ''}`}
                onClick={() => setSelLvl(i)}
              >
                <div className="lnum">{i + 1}</div>
                <div className="lname">{l.nm}</div>
                <div className="ldesc">{l.desc}</div>
              </div>
            ))}
          </div>
          <button className="play-btn" onClick={() => startGame(selLvl)}>¡JUGAR!</button>
        </div>

        {/* GAME SCREEN */}
        <div className={`memo-scr${screen === 'game' ? ' on' : ''}`}>
          <div className="hdr">
            <div className="st">
              <div className="stl">Nivel</div>
              <div className="stv">{selLvl + 1}</div>
            </div>
            <div className="st">
              <div className="stl">Tiempo</div>
              <div className="stv" style={{ color: timerColor, transition: 'color 0.4s' }}>{timeLeft}</div>
            </div>
            <div className="st">
              <div className="stl">Movimientos</div>
              <div className="stv">{moves}</div>
            </div>
            <div className="st">
              <div className="stl">Pares</div>
              <div className="stv">{matched}/{lv?.pairs ?? 0}</div>
            </div>
            <button className="home-btn" onClick={() => {
              if (timerRef.current) clearInterval(timerRef.current)
              setOverlay(o => ({ ...o, show: false }))
              setScreen('start')
            }}>🏠 Salir</button>
          </div>

          <div className="tbar-w">
            <div className="tbar" style={{ width: `${pct}%`, background: timerColor }} />
          </div>

          <div
            className="memo-grid"
            style={{ gridTemplateColumns: `repeat(${lv?.cols ?? 4},1fr)` }}
          >
            {cards.map((c, i) => (
              <div
                key={c.ci}
                className={`card${c.fp ? ' fp' : ''}${c.mp ? ' mp' : ''}`}
                onClick={() => flip(i)}
              >
                <div className="ci">
                  <div className="cb">
                    <img src={LOGO_URL} alt="SeiTu" loading="lazy" />
                  </div>
                  <div className="cf">
                    <img className="cimg" src={c.url} alt={c.n} loading="lazy" />
                    <div className="cn">{c.n}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RESULT OVERLAY */}
        <div className={`ov${overlay.show ? ' on' : ''}`}>
          <div className="ovb">
            <div className="ov-icon">{overlay.won ? '🎉' : '😢'}</div>
            <div className="ov-stars">{overlay.stars}</div>
            <div className="ov-title">{overlay.title}</div>
            <div className="ov-sub">{overlay.sub}</div>
            <div className="ov-btns">
              <button className="btn-s" onClick={() => startGame()}>🔄 Reintentar</button>
              {overlay.showNext && (
                <button className="btn-p" onClick={() => startGame(selLvl + 1)}>
                  Nivel {selLvl + 2} ▶
                </button>
              )}
              <button className="btn-p" onClick={() => {
                const text = `¡Jugué MemoSeiTu 🍦! ${overlay.sub} ${overlay.stars}`
                if (navigator.share) {
                  navigator.share({ text })
                } else {
                  navigator.clipboard?.writeText(text)
                }
              }}>Compartir ▶</button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
