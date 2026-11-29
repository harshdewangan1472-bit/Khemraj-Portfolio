import { useEffect, useRef, useState } from 'react'
import { P, nav, stats, cards, vision, gallery, updates } from './data.js'
const img = (n) => `${import.meta.env.BASE_URL}images/${n}.jpg`
function Img({ n, className = '', alt = '', style }) {
  const [bad, setBad] = useState(false)
  return bad ? <div className={`ph ${className}`} role="img" aria-label={alt}><span>ख</span></div>
    : <img className={className} src={img(n)} alt={alt} style={style} loading="lazy" onError={() => setBad(true)} />
}
function useSeen(th = 0.2) {
  const ref = useRef(null); const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: th })
    ref.current && io.observe(ref.current); return () => io.disconnect()
  }, [th]); return [ref, seen]
}
function Reveal({ children, d = 0, className = '' }) {
  const [ref, seen] = useSeen(0.15)
  return <div ref={ref} className={`rv ${seen ? 'in' : ''} ${className}`} style={{ transitionDelay: `${d}ms` }}>{children}</div>
}
function Count({ n, s }) {
  const [ref, seen] = useSeen(0.5); const [v, setV] = useState(0)
  useEffect(() => {
    if (!seen) return; let r, t0
    const step = (t) => { t0 ??= t; const p = Math.min((t - t0) / 1400, 1); setV(n * (1 - Math.pow(1 - p, 3))); if (p < 1) r = requestAnimationFrame(step) }
    r = requestAnimationFrame(step); return () => cancelAnimationFrame(r)
  }, [seen, n])
  return <b ref={ref}>{n % 1 ? v.toFixed(1) : Math.round(v)}{s}</b>
}
const Lotus = () => <img src={`${import.meta.env.BASE_URL}images/bjp-logo.png`} width="40" height="40" alt="भाजपा" style={{ objectFit: 'contain' }} />

function HeroScene() {
  return (
    <div className="hero-scene" aria-hidden="true">
      {/* Coded layered sweeps + Red Fort arch */}
      <svg className="hero-curves" viewBox="0 0 900 720" preserveAspectRatio="xMaxYMid slice" fill="none">
        <defs>
          <linearGradient id="goldSweep" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#d49c48" />
            <stop offset="55%" stopColor="#b9803a" />
            <stop offset="100%" stopColor="#8a5a1e" />
          </linearGradient>
          <linearGradient id="greenSweep" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#17523e" />
            <stop offset="55%" stopColor="#0f3d2e" />
            <stop offset="100%" stopColor="#08241b" />
          </linearGradient>
          <clipPath id="domeArchClip">
            <path d="M490 720 C515 410, 665 155, 900 135 L900 605 C765 620, 675 665, 635 720 Z" />
          </clipPath>
        </defs>

        {/* Golden-ochre diagonal curved sweep */}
        <path className="sweep-gold" d="M180 720 C275 430, 450 160, 655 0 L900 0 L900 720 Z" fill="url(#goldSweep)" stroke="#ffffff" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />

        {/* Deep green diagonal curved sweep */}
        <path className="sweep-green" d="M275 720 C380 420, 555 160, 750 0 L900 0 L900 720 Z" fill="url(#greenSweep)" stroke="#ffffff" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />

        {/* Real Red Fort Arch Cutout shifted right */}
        <g clipPath="url(#domeArchClip)" className="dome-group">
          <image
            className="fort-img"
            href={`${import.meta.env.BASE_URL}images/red-fort.jpg`}
            x="490"
            y="125"
            width="420"
            height="600"
            preserveAspectRatio="xMidYMid slice"
          />
        </g>
        {/* Thin crisp white arch outline */}
        <path className="arch-line" d="M490 720 C515 410, 665 155, 900 135" stroke="#ffffff" strokeWidth="1.8" vectorEffect="non-scaling-stroke" fill="none" />
        <path className="arch-line" d="M635 720 C675 665, 765 620, 900 605" stroke="#ffffff" strokeWidth="1.6" vectorEffect="non-scaling-stroke" fill="none" />
      </svg>
    </div>
  )
}

function GalleryCarousel({ items, onOpen }) {
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchX = useRef(null)
  const len = items.length
  const step = (dir) => setIdx((i) => (i + dir + len) % len)

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setIdx((i) => (i + 1) % len), 1800)
    return () => clearInterval(id)
  }, [paused, len])

  const getOffset = (i) => {
    let d = (i - idx + len) % len
    if (d > len / 2) d -= len
    return d
  }

  return (
    <div
      className="gal-wrap"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; setPaused(true) }}
      onTouchEnd={(e) => {
        if (touchX.current !== null) {
          const dx = e.changedTouches[0].clientX - touchX.current
          if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1)
        }
        touchX.current = null
        setPaused(false)
      }}
    >
      <div className="gal-stage">
        {items.map(([n, c, pos], i) => {
          const d = getOffset(i)
          const abs = Math.abs(d)
          const cls = d === 0 ? 'gal-card active' : abs === 1 ? 'gal-card near' : abs === 2 ? 'gal-card far' : 'gal-card hide'
          return (
            <button
              key={n}
              type="button"
              className={cls}
              style={{ '--d': d, zIndex: 5 - abs }}
              aria-label={c}
              onClick={() => (d === 0 ? onOpen([n, c]) : setIdx(i))}
            >
              <Img n={n} alt={c} style={pos ? { objectPosition: pos } : undefined} />
            </button>
          )
        })}
        <button type="button" className="gal-nav prev" aria-label="पिछला" onClick={() => step(-1)}>‹</button>
        <button type="button" className="gal-nav next" aria-label="अगला" onClick={() => step(1)}>›</button>
      </div>
      <div className="gal-dots">
        {items.map(([n, c], i) => (
          <button
            key={n}
            type="button"
            className={i === idx ? 'on' : ''}
            aria-label={c}
            onClick={() => setIdx(i)}
          />
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const [open, setOpen] = useState(false); const [sc, setSc] = useState(false); const [lb, setLb] = useState(null)
  const [f, setF] = useState({ name: '', phone: '', msg: '' })
  useEffect(() => { const h = () => setSc(scrollY > 30); h(); addEventListener('scroll', h, { passive: true }); return () => removeEventListener('scroll', h) }, [])
  useEffect(() => { document.body.style.overflow = open || lb ? 'hidden' : '' }, [open, lb])
  const go = (id) => { setOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }) }
  const send = (e) => { e.preventDefault(); const t = `नमस्ते ${P.name} जी,\nनाम: ${f.name}\nफोन: ${f.phone}\n${f.msg}`; window.open(`https://wa.me/${P.wa}?text=${encodeURIComponent(t)}`, '_blank') }
  return (<>
    <header className={`nav ${sc ? 'sc' : ''}`}>
      <a className="brand" href="#top" onClick={(e) => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }) }}><Lotus /><span><b>{P.name}</b><small>{P.role}</small></span></a>
      <nav className={open ? 'open' : ''}>{nav.map(([id, l]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); go(id) }}>{l}</a>)}
        <button className="btn sm mob" onClick={() => go('connect')}>संपर्क करें</button></nav>
      <button className="btn sm dsk" onClick={() => go('connect')}>अभियान से जुड़ें</button>
      <button className={`burger ${open ? 'x' : ''}`} aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /></button>
    </header>

    <main id="top">
      <section className="hero">
        <HeroScene />
        <div className="hero-txt">
          <p className="eyebrow load" style={{ '--i': 0 }}>{P.wing}</p>
          <h1><span className="load" style={{ '--i': 1 }}>सेवा, समर्पण</span><span className="load" style={{ '--i': 2 }}>और</span><em className="load" style={{ '--i': 3 }}>सशक्तिकरण</em></h1>
          <p className="lead load" style={{ '--i': 4 }}>समाज के उत्थान, एकजुटता और छत्तीसगढ़ के विकास के लिए संकल्पित। जनता के बीच, जनता के साथ।</p>
          <div className="cta load" style={{ '--i': 5 }}><button className="btn" onClick={() => go('about')}>मेरी यात्रा जानें</button><a className="btn ghost" href={P.fb} target="_blank" rel="noreferrer">▶ Facebook पर देखें</a></div>
        </div>
        <div className="hero-portrait-wrap load" style={{ '--i': 2 }}>
          <img className="hero-portrait" src={`${import.meta.env.BASE_URL}images/hero-portrait.png`} alt={P.name} />
        </div>
        <div className="stats">{stats.map((s, i) => <div key={i}>{s.t ? <b>{s.t}</b> : <Count n={s.n} s={s.s} />}<span>{s.l}</span></div>)}</div>
      </section>

      <section id="about" className="sec about">
        <Reveal className="about-img"><Img n="about" alt={P.name} /></Reveal>
        <Reveal d={100}><p className="eyebrow">परिचय</p><h2>उद्देश्य के साथ जनता का प्रतिनिधि</h2>
          <p>{P.name} भारतीय जनता पार्टी छत्तीसगढ़ में <b>प्रदेश उपाध्यक्ष, अजा मोर्चा</b> के रूप में संगठन और समाज की सेवा में सक्रिय हैं। समाज के हर वर्ग तक विकास, शिक्षा और सम्मान पहुँचाना उनका संकल्प है।</p>
          <blockquote>“लक्ष्य बड़ा रखो, मेहनत सच्ची रखो, रास्ते खुद बनते जाएंगे।”</blockquote>
          <button className="btn ghost" onClick={() => go('connect')}>संपर्क करें</button></Reveal>
      </section>

      {/* From Uiverse.io by bhaveshxrawat - https://uiverse.io/bhaveshxrawat/dangerous-quail-58 (MIT License) */}
      {/* <section id="sankalp" className="sec">
        <Reveal><p className="eyebrow">मुख्य संकल्प</p><h2>असली बदलाव पर फोकस</h2></Reveal>
        <div className="cards">{cards.map(([n, t, d], i) => <Reveal key={t} d={i * 80}><article className="sankalp-card"><div className="sankalp-inner"><Img n={n} alt={t} className="sankalp-bg" /><div className="sankalp-content"><h3>{t}</h3><p>{d}</p></div></div></article></Reveal>)}</div>
      </section> */}

      {/* <section id="vision" className="sec vis">
        <Reveal className="vbox"><p className="eyebrow lt">मेरा विज़न</p><h2>सशक्त, समावेशी और प्रगतिशील छत्तीसगढ़</h2><p>ऐसा समाज जहाँ हर नागरिक सम्मान के साथ आगे बढ़े।</p></Reveal>
        <ol className="steps">{vision.map(([ic, t, d], i) => <Reveal key={t} d={i * 90}><li><span className="dot">{ic}</span><b>{t}</b><small>{d}</small></li></Reveal>)}</ol>
      </section> */}

      <section id="gallery" className="sec gal-sec">
        <Reveal><p className="eyebrow">गैलरी</p><h2>यात्रा की प्रमुख झलकियाँ</h2></Reveal>
        <GalleryCarousel items={gallery} onOpen={setLb} />
      </section>

      <section id="updates" className="sec ups">
        <Reveal><p className="eyebrow">ताज़ा अपडेट्स</p><h2>सोशल मीडिया से</h2></Reveal>
        <div className="ulist">{updates.map(([d, t, s], i) => <Reveal key={t} d={i * 80}><a className="up" href={P.fb} target="_blank" rel="noreferrer"><time>{d}</time><div><b>{t}</b><small>{s}</small></div><span>↗</span></a></Reveal>)}</div>
        <Reveal className="soc"><a href={P.fb} target="_blank" rel="noreferrer"><b>Facebook</b><span>4.1K followers · Khemraj Bakrey</span></a><a href={P.ig} target="_blank" rel="noreferrer"><b>Instagram</b><span>@bakreykhemraj</span></a></Reveal>
      </section>

      <section id="connect" className="sec join">
        <Reveal className="jbox"><div><p className="eyebrow lt">आप भी जुड़ें</p><h2>बदलाव का हिस्सा बनें</h2><p>अपनी बात, सुझाव या सहयोग का संदेश भेजें। सीधे WhatsApp पर पहुँचेगा।</p>
          <p className="ct"><a href={`tel:${P.phone.replace(/\s/g, '')}`}>📞 {P.phone}</a><a href={`mailto:${P.email}`}>✉️ {P.email}</a></p></div>
          <form onSubmit={send}><input required placeholder="आपका नाम" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /><input required type="tel" placeholder="मोबाइल नंबर" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /><textarea required rows="3" placeholder="आपका संदेश" value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} /><button className="btn gold">WhatsApp पर भेजें</button></form></Reveal>
      </section>
    </main>

    <footer><div><b>{P.name}</b><small>{P.role} · {P.wing}</small></div><small>© {new Date().getFullYear()} {P.en}. सर्वाधिकार सुरक्षित।</small></footer>
    <a className="wa" href={`https://wa.me/${P.wa}`} target="_blank" rel="noreferrer" aria-label="WhatsApp">💬</a>
    {lb && <div className="lb" onClick={() => setLb(null)}><div onClick={(e) => e.stopPropagation()}><Img n={lb[0]} alt={lb[1]} /><p>{lb[1]}</p><button aria-label="बंद करें" onClick={() => setLb(null)}>✕</button></div></div>}
  </>)
}
