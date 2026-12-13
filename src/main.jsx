import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Clock3, Expand, MapPin,
  Menu, Minus, Pause, Phone, Play, Plus, Star, X,
} from 'lucide-react'
import DriftWall from './DriftWall'
import { useSectionSnap } from './useSectionSnap'
import { sections, projects, tiles, services, whatsapp, mapLink } from './data'
import './style.css'

function WhatsApp() {
  return <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true">
    <path d="M12.04 2a9.89 9.89 0 0 0-8.59 14.82L2 22l5.3-1.39A9.91 9.91 0 1 0 12.04 2Zm0 18.13c-1.52 0-2.96-.41-4.25-1.17l-.3-.18-3.08.8.83-3-.2-.32a8.23 8.23 0 1 1 7 3.87Zm4.51-6.15c-.25-.12-1.47-.72-1.7-.8-.22-.08-.39-.12-.55.12-.16.25-.64.8-.78.97-.15.16-.29.18-.54.06a6.66 6.66 0 0 1-3.37-2.95c-.25-.43.25-.4.74-1.37.08-.17.04-.31-.02-.43l-.76-1.84c-.2-.48-.4-.41-.55-.42h-.48c-.16 0-.43.07-.66.31-.22.25-.86.85-.86 2.07s.89 2.4 1.01 2.56c.12.17 1.74 2.66 4.21 3.74 1.57.67 2.18.73 2.96.61.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.07-.1-.23-.16-.48-.27Z"/>
  </svg>
}

function Rating() {
  return <div className="rating">
    <svg viewBox="0 0 24 24" width="23" height="23" aria-label="Google" role="img">
      <path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09Z"/>
      <path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76A6.61 6.61 0 0 1 5.83 14H2.14v2.85A11 11 0 0 0 12 23Z"/>
      <path fill="#fbbc05" d="M5.83 14a6.55 6.55 0 0 1 0-4V7.15H2.14a11 11 0 0 0 0 9.7Z"/>
      <path fill="#ea4335" d="M12 5.36a6 6 0 0 1 4.21 1.65l3.15-3.15A10.55 10.55 0 0 0 12 1a11 11 0 0 0-9.86 6.15L5.83 10A6.58 6.58 0 0 1 12 5.36Z"/>
    </svg>
    <strong>5,0</strong>
    <span className="stars" aria-hidden="true">{Array.from({length:5}, (_, i) => <Star size={16} fill="currentColor" key={i}/>)}</span>
    <span>8 avaliações no Google</span>
  </div>
}

function Brand() {
  return <a className="brand" href="#inicio" aria-label="SS Vidros e Esquadrias — Início">
    <img src="./public/imagens/logo.webp" alt="SS Vidros & Esquadrias" width="420" height="280"/>
  </a>
}

function ContactLink({ children, subject, className = 'primary' }) {
  return <a href={whatsapp(subject)} className={className} target="_blank" rel="noopener noreferrer">
    {children ?? <>Solicitar orçamento <ArrowUpRight size={21}/></>}
  </a>
}

function Header() {
  const [active, setActive] = useState('inicio')
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  useEffect(() => {
    const blocks = sections.map(([id]) => document.getElementById(id))
    function update() {
      const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      const section = blocks.filter(b => b.getBoundingClientRect().top <= innerHeight * 0.36).at(-1)
      setActive(end ? 'contato' : section?.id ?? 'inicio')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  useEffect(() => {
    if (!open) return
    function dismiss(e) {
      if (e.key === 'Escape') { setOpen(false); toggle.current.focus() }
      if (!e.target.closest('header')) setOpen(false)
    }
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])
  return <>
    <header onClick={e => { if (e.target.closest('a')) setOpen(false) }}>
      <div className="wrap bar">
        <Brand/>
        <ContactLink className="header-contact"><WhatsApp/> Fale conosco</ContactLink>
        <button ref={toggle} type="button" aria-expanded={open} aria-controls="nav" aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          className="menu" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
        <nav aria-label="Principal" id="nav" className={open ? 'open' : ''}>
          {sections.map(([id, name]) => <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>{name}</a>)}
        </nav>
      </div>
    </header>
    {active !== 'inicio' && active !== 'contato' && <ContactLink className="floating">
      <WhatsApp/><span className="sr-only">Solicitar orçamento pelo WhatsApp</span>
    </ContactLink>}
  </>
}

function Hero({ onSelect, viewing }) {
  const [paused, setPaused] = useState(() =>
    matchMedia('(prefers-reduced-motion: reduce)').matches || !!navigator.connection?.saveData)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setPaused(media.matches || !!navigator.connection?.saveData)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const label = paused ? 'Iniciar movimento das fotos' : 'Pausar movimento das fotos'
  return <section className="hero" id="inicio" aria-label="Início">
    <div className="wrap intro">
      <div className="copy">
        <div className="eyebrow location"><MapPin size={17}/> Cuiabá – MT e região</div>
        <h1>Vidros <span>&amp;</span><br/>Esquadrias<span>.</span></h1>
        <p>Instalação e manutenção de vidros e esquadrias de alumínio para residências e empresas.</p>
        <div className="actions">
          <ContactLink/>
          <a className="secondary" href="#projetos">Ver projetos <ArrowDown size={18}/></a>
        </div>
        <Rating/>
      </div>
    </div>
    <div className="wall">
      <DriftWall items={tiles} onSelect={onSelect} paused={paused || viewing}/>
      <button className="circle pause" aria-label={label} title={label} onClick={() => setPaused(!paused)}>
        {paused ? <Play fill="currentColor" size={16}/> : <Pause fill="currentColor" size={16}/>}
      </button>
    </div>
  </section>
}

function ProjectImage({ project, sizes }) {
  return <img alt={project.alt} src={project.image} srcSet={project.image + ' 640w, ' + project.full + ' ' + widths[project.id] + 'w'}
    sizes={sizes} loading="lazy" decoding="async"/>
}

const widths = { entrada:1083, box:1089, cozinha:1200, escritorio:1442, lavanderia:1098, varanda:1096, fachada:1284 }

function Services() {
  const [selected, select] = useState(0)
  const project = projects[services[selected][2]]
  return <section id="servicos" className="section light">
    <div className="wrap split">
      <div>
        <div className="eyebrow">Serviços</div>
        <h2>O que fazemos<span>.</span></h2>
        <div className="services">
          {services.map(([name, text], i) => {
            const expanded = selected === i
            return <div className="service" key={name}>
              <h3><button aria-expanded={expanded} aria-disabled={expanded} aria-controls={'detail-' + i} onClick={() => select(i)}>
                {name}{expanded ? <Minus/> : <Plus/>}
              </button></h3>
              <div className="detail" hidden={!expanded} id={'detail-' + i}>
                <p>{text}</p>
                <ContactLink subject={name} className="text-link">Pedir orçamento <ArrowUpRight size={17}/></ContactLink>
              </div>
            </div>
          })}
        </div>
      </div>
      <div className="feature"><ProjectImage key={project.id} project={project} sizes="(max-width: 760px) 90vw, 44vw"/></div>
    </div>
  </section>
}

function Controls({ step }) {
  return <div className="controls">
    <button className="circle" aria-label="Projeto anterior" onClick={() => step(-1)}><ArrowLeft/></button>
    <button className="circle" aria-label="Próximo projeto" onClick={() => step(1)}><ArrowRight/></button>
  </div>
}

function Gallery({ onSelect }) {
  const list = useRef(null)
  function step(direction) {
    const rail = list.current
    const spacing = rail.children[1].offsetLeft - rail.children[0].offsetLeft
    const max = rail.scrollWidth - rail.clientWidth
    const wrap = direction < 0 ? rail.scrollLeft <= 1 : rail.scrollLeft >= max - 1
    rail.scrollTo({ left: wrap ? (direction < 0 ? max : 0) : rail.scrollLeft + direction * spacing })
  }
  return <section id="projetos" className="section">
    <div className="wrap">
      <div className="section-head">
        <div><div className="eyebrow">Galeria</div><h2>Projetos<span>.</span></h2></div>
        <Controls step={step}/>
      </div>
      <div className="rail" ref={list}>
        {projects.map(project =>
          <button className="project" key={project.id} onClick={() => onSelect(project)} aria-label={'Ampliar ' + project.title}>
            <ProjectImage project={project} sizes="(max-width: 620px) 78vw, (max-width: 990px) 44vw, 30vw"/>
            <span>{project.title}<Expand size={19}/></span>
          </button>)}
      </div>
    </div>
  </section>
}

function Viewer({ item, onSelect, onClose }) {
  const dialog = useRef(null)
  const start = useRef(null)
  const index = projects.indexOf(item)
  function step(n) { onSelect(projects[(index + n + projects.length) % projects.length]) }
  useEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => el.close()
  }, [])
  return <dialog ref={dialog} aria-label="Foto do projeto" onClose={onClose}
    onClick={e => { if (e.target === e.currentTarget) dialog.current.close() }}
    onKeyDown={e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }}>
    <button className="circle close" aria-label="Fechar foto" onClick={() => dialog.current.close()}><X/></button>
    <img key={item.id} src={item.full} alt={item.alt}
      onTouchStart={e => { start.current = e.touches.length === 1 ? e.touches[0].clientX : null }}
      onTouchEnd={e => {
        const dx = e.changedTouches[0].clientX - start.current
        if (start.current !== null && Math.abs(dx) > 65) step(dx > 0 ? -1 : 1)
        start.current = null
      }}/>
    <div className="caption">
      <span aria-live="polite"><small>0{index + 1} / 0{projects.length}</small>{item.title}</span>
      <Controls step={step}/>
    </div>
  </dialog>
}

function About() {
  return <section className="section light" id="sobre">
    <div className="wrap split">
      <div className="feature"><ProjectImage project={projects[3]} sizes="(max-width: 760px) 90vw, 44vw"/></div>
      <div>
        <div className="eyebrow">Sobre a SS Vidros</div>
        <h2>Transparência na qualidade<span>.</span></h2>
        <p>Em Cuiabá e região, a SS Vidros &amp; Esquadrias cuida da instalação e da manutenção de vidros e esquadrias de alumínio.</p>
        <p>De um box de banheiro às divisórias de um escritório, cada ambiente pede um cuidado diferente. Converse com nossa equipe sobre o seu projeto.</p>
        <a href="#contato" className="text-link">Entre em contato <ArrowDown size={18}/></a>
      </div>
    </div>
  </section>
}

function Contact() {
  return <footer id="contato">
    <div className="wrap">
      <div className="split section">
        <div>
          <div className="eyebrow">Contato</div>
          <h2>Vamos falar do seu projeto<span>?</span></h2>
          <ContactLink><WhatsApp/> Solicitar orçamento</ContactLink>
        </div>
        <address>
          <a href="tel:+5565992904378"><Phone/> <span>(65) 99290-4378</span></a>
          <a href={mapLink} target="_blank" rel="noopener noreferrer"><MapPin/>
            <span>Travessa Itaporã, Cohab Nova<br/>Cuiabá – MT, 78025-418<br/><b className="text-link">Abrir no Maps <ArrowUpRight size={16}/></b></span>
          </a>
          <div><Clock3/><span>Segunda a sexta, das 07h30 às 17h30<br/>Sábados e domingos, fechado</span></div>
        </address>
      </div>
      <div className="foot">
        <Brand/>
        <a href="https://www.instagram.com/ssvidros.esquadrias/" target="_blank" rel="noopener noreferrer">Instagram <ArrowUpRight/></a>
        <a href="https://www.threads.com/@ssvidros.esquadrias" target="_blank" rel="noopener noreferrer">Threads <ArrowUpRight/></a>
        <a className="circle" href="#inicio" aria-label="Voltar ao início"><ArrowUp/></a>
      </div>
    </div>
  </footer>
}

function App() {
  useSectionSnap()
  const [item, select] = useState(null)
  useEffect(() => {
    const destination = document.getElementById(location.hash.slice(1))
    destination?.scrollIntoView({ behavior:'instant' })
  }, [])
  return <>
    <a className="skip" href="#servicos">Ir aos serviços</a>
    <Header/>
    <main>
      <Hero onSelect={select} viewing={!!item}/>
      <Services/>
      <Gallery onSelect={select}/>
      <About/>
    </main>
    <Contact/>
    {item && <Viewer item={item} onSelect={select} onClose={() => select(null)}/>}
  </>
}

createRoot(document.getElementById('root')).render(<App/>)
