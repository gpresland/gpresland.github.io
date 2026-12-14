export interface WorkItem {
  title: string;
  description: string;
}

export interface RoleStage {
  role: string;
  period: string;
  current?: boolean;
  bullets: string[];
}

export interface TimelineGroup {
  company: string;
  period: string;
  current?: boolean;
  stages: RoleStage[];
}

export interface RecognitionRow {
  category: string;
  title: string;
  detail: string;
  year: string;
}

export interface PatentItem {
  number: string;
  year: string;
}

export interface WritingSummary {
  slug: string;
  title: string;
  date: string;
  summary: string;
}

export const PROFILE = {
  name: 'Greg Presland',
  subtitle: 'Engineering Leader · 20+ Years',
  headlineLead: 'Building enterprise systems —',
  headlineSub: 'AI platforms and engineering tools',
  bioLead:
    'At Rocket Companies, Inc. (NYSE: RKT), I lead engineering teams on modern web platforms, mentor engineers and leaders, consult on AI governance, and build enterprise AI tools hands-on. I also help organize technology talks—including a monthly CTO forum for up to 2,500 attendees—and previously built industrial simulation and testing software, co-inventing ',
  bioPatentLinkText: 'two patents',
  bioTail: '.',
  // Split parts so no raw email string appears in static HTML for scrapers
  emailParts: ['gpresland', 'gmail', 'com'] as const,
  emailDisplay: 'gpresland[at]gmail.com',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/gpresland/' },
    { label: 'GitHub', href: 'https://github.com/gpresland' }
  ]
};

export const SELECTED_WORK: WorkItem[] = [
  {
    title: 'AI Skill Registry & InfoSec Governance',
    description:
      'Built an internal enterprise AI skill registry and partnered with InfoSec to define company-wide governance, agentic harnesses, and automated compliance guardrails.'
  },
  {
    title: 'Agentic SDLC & Incident Tooling',
    description:
      'Engineered AI workflows for work-item specification, automated brand and accessibility audits across major web properties, and SEV-1 forensic diagnosis.'
  },
  {
    title: 'Headless Web Platform Modernization',
    description:
      'Led the architecture and rollout of a code-first headless CMS (Payload CMS), replacing legacy monoliths across major Rocket dot-com properties.'
  },
  {
    title: 'Engineering Community & AI Enablement',
    description:
      'Directed company-wide engineering tech talks, co-ran a weekly AI sharing forum to grow developer skills, mentored engineers and leaders, and helped organize a monthly CTO technology forum reaching up to 2,500 attendees.'
  }
];

export const TIMELINE: TimelineGroup[] = [
  {
    company: 'Rocket Companies',
    period: '2020 — Present',
    current: true,
    stages: [
      {
        role: 'Senior Team Leader',
        period: '2023 — Present',
        current: true,
        bullets: [
          'Directs multi-tenant web platforms and enterprise AI skill governance across engineering squads.',
          'Helps organize enterprise tech talks (including a monthly CTO forum for up to 2,500 attendees), mentors engineers and leaders, and shaped AI-first technical interviewing.'
        ]
      },
      {
        role: 'Team Leader',
        period: '2020 — 2023',
        bullets: [
          'Led delivery squads across consumer and partner web platforms.',
          'Introduced language-agnostic technical interviewing pods and a stream-wide engineering guidebook.'
        ]
      },
      {
        role: 'Senior Software Developer',
        period: '2020',
        bullets: [
          "Part of the original engineering team that stood up Rocket's mortgage entry into Canada, building its initial software and infrastructure."
        ]
      }
    ]
  },
  {
    company: 'Radix Inc. / AIS Technologies Group',
    period: '2017 — 2020',
    stages: [
      {
        role: 'Senior Software Developer',
        period: '2017 — 2020',
        bullets: [
          'Lead developer for industrial tracking software and HTML5/WebGL 3D reporting.',
          'Designed and built a game-engine-based PLC and camera simulation framework.'
        ]
      }
    ]
  },
  {
    company: 'Brave Control Solutions',
    period: '2015 — 2017',
    stages: [
      {
        role: 'Senior Software Developer',
        period: '2015 — 2017',
        bullets: [
          'Architected and led the engineering work for automated parking garage software.',
          'Designed and built virtual PLC commissioning simulations and modern web-based HMIs.'
        ]
      }
    ]
  },
  {
    company: 'EcoTEMP Manufacturing / GreenWIND Global',
    period: '2006 — 2015',
    stages: [
      {
        role: 'IT Manager & Programmer',
        period: '2006 — 2015',
        bullets: [
          'Built cross-platform PLC communication software, custom web HMIs, and manufacturing test systems.',
          'Led cold-climate wind-energy R&D across North America and Europe; co-inventor on two patents.'
        ]
      }
    ]
  }
];

export const RECOGNITION: RecognitionRow[] = [
  {
    category: 'Speaking',
    title: 'Guest Lecturer — Master of Computer Science',
    detail: 'University of Windsor · Technology strategy & modern software engineering',
    year: '2021 — 2023'
  },
  {
    category: 'Mentorship',
    title: 'MAC Cohort Capstone Projects',
    detail: 'University of Windsor · Fall 2024 & Spring 2025 Cohorts',
    year: '2024 — 2025'
  },
  {
    category: 'Mentorship',
    title: 'Job Shadowing Host',
    detail: 'University of Windsor',
    year: '2024 — 2025'
  },
  {
    category: 'Community',
    title: 'Hackathon Judge & Mentor',
    detail: 'Hack The North, MasseyHacks (2016–2018, X–XI), WinHacks',
    year: '2016 — 2025'
  },
  {
    category: 'Awards',
    title: 'Rock Honors Nominee · 2× VolunCheers Award · StackOverflow MVP',
    detail: 'Rocket Companies',
    year: '2021 — 2025'
  },
  {
    category: 'Certification',
    title: 'Certified SAFe® 5 Scrum Master',
    detail: 'Scaled Agile, Inc.',
    year: '2021'
  }
];

export const PATENTS: PatentItem[] = [
  {
    number: 'US 2011/0038729 A1',
    year: '2010'
  },
  {
    number: 'WO 2011/018695 A1',
    year: '2010'
  }
];
