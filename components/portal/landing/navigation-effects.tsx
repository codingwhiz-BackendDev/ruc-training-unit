'use client'

import { useEffect } from 'react'

export function NavigationEffects() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('.site-header')
    const mobileMenu = header?.querySelector<HTMLDetailsElement>('.mobile-navigation')
    if (!header) return

    const updateHeader = () => {
      header.dataset.scrolled = String(window.scrollY > 12)
    }
    const closeMenu = () => {
      if (mobileMenu) mobileMenu.open = false
    }

    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    mobileMenu?.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu)
    })

    return () => {
      window.removeEventListener('scroll', updateHeader)
      mobileMenu?.querySelectorAll('a').forEach((link) => {
        link.removeEventListener('click', closeMenu)
      })
    }
  }, [])

  return null
}
