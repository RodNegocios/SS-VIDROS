import { useEffect } from 'react'

// Only finish a short approach. Never cancel a wheel or touch event, or
// pull the page back to a section the visitor has just left.
export function useSectionSnap() {
  useEffect(() => {
    const enabled = matchMedia('(min-width: 1000px) and (min-height: 690px) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const sections = [...document.querySelectorAll('main > section, footer')]
    const header = document.querySelector('header')
    let previous = scrollY
    let timer
    function onScroll() {
      clearTimeout(timer)
      const direction = Math.sign(scrollY - previous)
      previous = scrollY
      if (!enabled.matches || !direction) return
      timer = setTimeout(() => {
        if (!enabled.matches || document.querySelector('dialog[open]')) return
        const distance = Math.min(88, innerHeight * 0.1)
        const target = sections.find(section => {
          const remaining = (section.getBoundingClientRect().top - header.offsetHeight) * direction
          return remaining > 1 && remaining < distance
        })
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 120)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])
}
