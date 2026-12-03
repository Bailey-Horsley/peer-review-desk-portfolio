import type { Phase } from "./workflow";

type Sample = {
  reference: string;
  title: string;
  authors: string;
  subject: string;
  abstract: string;
  excerpt: string;
  phase: Phase;
};

export const samples: Sample[] = [
  {
    reference: "FW-028",
    title: "How street trees shape summer walking routes",
    authors: "Imani Ellis and Arjun Patel",
    subject: "Urban ecology",
    abstract: "This study compares walking routes of similar length to examine whether shade from street trees affects which routes people choose on warm afternoons.",
    excerpt: "The field team mapped shade along six pairs of routes. For each pair, the routes shared an origin and destination. Observers recorded foot traffic in 15-minute intervals, alternating the order of observations across days.",
    phase: "new",
  },
  {
    reference: "FW-027",
    title: "Measuring rain-garden performance after storms",
    authors: "Leila Morton and Ren Ito",
    subject: "Water systems",
    abstract: "A field protocol compares surface drainage in three rain gardens after short and prolonged rainfall.",
    excerpt: "Fixed depth gauges were read after each storm. Time to drain was recorded alongside rainfall totals and the interval since the previous storm.",
    phase: "awaiting-decision",
  },
  {
    reference: "FW-026",
    title: "Tracking erosion along coastal walking paths",
    authors: "Sofia Ng and Elias Carter",
    subject: "Coastal studies",
    abstract: "The study tests a repeatable method for recording erosion markers along a publicly accessible coastal path.",
    excerpt: "The same twelve locations were photographed from fixed positions after each visit. The two observers independently classified visible changes.",
    phase: "in-review",
  },
  {
    reference: "FW-025",
    title: "A repeatable survey for neighbourhood soundscapes",
    authors: "Noor James and Sam Okafor",
    subject: "Field methods",
    abstract: "A small pilot compares timed observations and audio recordings as ways to document everyday outdoor sound.",
    excerpt: "Observations covered early morning and late afternoon. Each observer used the same category definitions on every visit.",
    phase: "new",
  },
  {
    reference: "FW-024",
    title: "Counting pollinators in school gardens",
    authors: "Luca Reed and Esme Davies",
    subject: "Community ecology",
    abstract: "This paper evaluates whether a short observation checklist gives consistent pollinator counts in school gardens.",
    excerpt: "Observers counted visits to marked beds for ten minutes at a time. The checklist included weather, flower cover and observation start time.",
    phase: "decided",
  },
  {
    reference: "FW-023",
    title: "Seasonal shade around bus stops",
    authors: "Kira Brooks and Fabian Chen",
    subject: "Urban ecology",
    abstract: "The research describes a seasonal field survey of shade and seating at bus stops.",
    excerpt: "At each stop, photographs were taken from the same location during the same hour and coded for canopy cover and shelter.",
    phase: "in-review",
  },
];
