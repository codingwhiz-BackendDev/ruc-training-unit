import type { ProgrammeId } from "@/lib/portal/constants";

export type ProgrammeStory = {
  image: string;
  imageAlt: string;
  audience: string;
  learns: string[];

  duration: string;
  prerequisite: string;
  outcome: string;
  nextStart: string;
};

export const PROGRAMME_STORIES: Record<ProgrammeId, ProgrammeStory> = {
  believers: {
    image: "/images/programme-believers.png",
    imageAlt: "An open Bible on a wooden table in soft morning light",
    audience:
      "For new converts and anyone starting out in the Christian faith.",
    learns: [
      "The new birth and what it means to be saved",
      "Prayer and the daily walk with God",
      "The fundamental doctrines of the Christian faith",
    ],
    duration: "Details announced by the Training Department",
    prerequisite: "Details announced by the Training Department",
    outcome: "Foundation pathway",
    nextStart: "Next intake to be announced",
  },
  baptismal: {
    image: "/images/bible-study-hero.jpg",
    imageAlt:
      "University students writing and learning together during a Bible study",
    audience:
      "For believers preparing for water baptism and a public confession of faith.",
    learns: [
      "The doctrine and meaning of water baptism",
      "Christian conduct and the life of a baptised believer",
      "The spiritual disciplines that sustain your walk",
    ],
    duration: "Details announced by the Training Department",
    prerequisite: "Details announced by the Training Department",
    outcome: "Baptism preparation",
    nextStart: "Next intake to be announced",
  },
  workers: {
    image: "/images/nigerian-classroom.jpg",
    imageAlt:
      "Nigerian university students learning together in a lively classroom",
    audience:
      "For members called to serve in the church and to grow in ministry.",
    learns: [
      "How the church is structured and how ministry is organised",
      "The roles, obligations and character expected of workers",
      "Ministry administration for those serving in the church",
    ],
    duration: "Details announced by the Training Department",
    prerequisite: "Details announced by the Training Department",
    outcome: "Service pathway",
    nextStart: "Next intake to be announced",
  },
};

export const START_STEPS = [
  {
    title: "Choose a programme and register",
    body: "Pick the programme that fits you, then create your account with your name, matric number and academic details.",
  },
  {
    title: "Get your class",
    body: "Once your account is ready, teacher-led classes in your selected programme are checked for capacity and you receive the best available placement.",
  },
  {
    title: "Check your dashboard",
    body: "Your assigned teacher, venue and Sunday time appear on your dashboard. If every teacher-led class is full, you stay on the waiting list until a place opens.",
  },
  {
    title: "Attend on Sundays",
    body: "Your teacher records your attendance each Sunday. Your full record stays on your dashboard whenever you want to check it.",
  },
];

export const LANDING_QUESTIONS = [
  {
    question: "Who teaches the classes?",
    answer:
      "Teachers are appointed through an application that the Training Department reviews. Any registered student can apply from their dashboard.",
  },
  {
    question: "Can I change my class?",
    answer:
      "Classes are rebalanced by the Training Department so that every programme stays fair. If your class changes, you will receive a notification and your dashboard will show the new details.",
  },
  {
    question: "What if every class is full?",
    answer:
      "You stay on the waiting list and are placed automatically as soon as a seat opens. You will receive a notification when that happens.",
  },
  {
    question: "How is attendance recorded?",
    answer:
      "Your teacher marks attendance for each Sunday session. Corrections are recorded with a reason, and your history is always visible to you.",
  },
  {
    question: "Is it compulsory?",
    answer:
      "Participation guidance varies by programme. The Training Department will confirm the applicable requirement before registration.",
  },
  {
    question: "How long is each programme?",
    answer:
      "Programme duration will be confirmed by the Training Department for each intake.",
  },
  {
    question: "Do I get a certificate?",
    answer:
      "Certificate eligibility and the issuing process will be confirmed by the Training Department.",
  },
];
