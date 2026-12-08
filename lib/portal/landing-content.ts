import type { ProgrammeId } from '@/lib/portal/constants'

export type ProgrammeStory = {
  audience: string
  learns: string[]
  rhythm: string
}

export const PROGRAMME_STORIES: Record<ProgrammeId, ProgrammeStory> = {
  believers: {
    audience: 'For anyone new to the faith, or returning to it, who wants a clear and steady foundation.',
    learns: [
      'The gospel of Jesus Christ and what it means for your life',
      'The assurance of salvation and how to walk with God every day',
      'Prayer, the Word of God and fellowship in the local church',
    ],
    rhythm: 'Sunday classes with a teacher, a fixed venue and a set start time.',
  },
  baptismal: {
    audience: 'For believers preparing for baptism and a public confession of their faith.',
    learns: [
      'What baptism signifies in Scripture',
      'Living the covenant life of a baptised believer',
      'Preparing your testimony and your commitment to the church',
    ],
    rhythm: 'Sunday classes with a teacher, a fixed venue and a set start time.',
  },
  workers: {
    audience: 'For members called to serve in ministry and to grow as leaders in the church.',
    learns: [
      'Handling the Word of God accurately and with confidence',
      'Character, integrity and servant leadership',
      'Practical skills for serving effectively in your church',
    ],
    rhythm: 'Sunday classes with a teacher, a fixed venue and a set start time.',
  },
}

export const START_STEPS = [
  {
    title: 'Choose a programme and register',
    body: 'Pick the programme that fits you, then create your account with your name, matric number and academic details.',
  },
  {
    title: 'Confirm your email',
    body: 'Open the confirmation link we send you. Your place is reserved once your email address is confirmed.',
  },
  {
    title: 'Get your class',
    body: 'You are placed in the programme class with the most room, and its teacher, venue and time appear on your dashboard. If every class is full, you join the waiting list and are placed automatically when a seat opens.',
  },
  {
    title: 'Attend on Sundays',
    body: 'Your teacher records your attendance each Sunday. Your full record stays on your dashboard whenever you want to check it.',
  },
]

export const LANDING_QUESTIONS = [
  {
    question: 'Who teaches the classes?',
    answer:
      'Teachers are appointed through an application that the Training Department reviews. Any registered student can apply from their dashboard.',
  },
  {
    question: 'Can I change my class?',
    answer:
      'Classes are rebalanced by the Training Department so that every programme stays fair. If your class changes, you will receive a notification and your dashboard will show the new details.',
  },
  {
    question: 'What if every class is full?',
    answer:
      'You stay on the waiting list and are placed automatically as soon as a seat opens. You will receive a notification when that happens.',
  },
  {
    question: 'How is attendance recorded?',
    answer:
      'Your teacher marks attendance for each Sunday session. Corrections are recorded with a reason, and your history is always visible to you.',
  },
]
