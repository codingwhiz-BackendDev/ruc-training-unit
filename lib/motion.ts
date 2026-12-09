export const EASE = [0.22, 1, 0.36, 1] as const

export const reveal = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
}

export const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
}

export const fastTransition = { duration: 0.2, ease: EASE }
export const revealTransition = { duration: 0.65, ease: EASE }
