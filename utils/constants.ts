// utils/constants.ts (enhanced)
export const C = {
  bg:"#070710",surface:"#0d0d1c",card:"#111122",card2:"#161630",
  border:"#1c1c3a",borderHi:"#2a2a55",
  accent:"#7c6efa",accentLo:"#7c6efa18",
  teal:"#0eebd0",tealLo:"#0eebd018",
  amber:"#ffb340",amberLo:"#ffb34018",
  rose:"#ff4d72",roseLo:"#ff4d7218",
  sky:"#36d1ff",skyLo:"#36d1ff18",
  lime:"#86efac",limeLo:"#86efac18",
  text:"#eeeeff",muted:"#6868a0",dim:"#2a2a50",
} as const;

export const STAGES = ["Saved","Applied","Phone Screen","Interview","Offer","Rejected"] as const;
export const STAGE_COLORS: Record<string,string> = {
  Saved:C.muted, Applied:C.accent, "Phone Screen":C.sky,
  Interview:C.amber, Offer:C.teal, Rejected:C.rose,
};
export const PLAN_COLORS: Record<string,string> = { free:C.muted, pro:C.accent, premium:C.amber };
export const INTERVIEW_LEVELS = ["Junior","Mid","Senior","Staff","Principal"] as const;
export const INTERVIEW_TYPES = ["Behavioral","Technical","System Design","Culture Fit","Mixed"] as const;
export const TONES = ["Professional","Enthusiastic","Creative","Concise","Story-driven"] as const;

export const PLAN_LIMITS = { free:3, pro:50, premium:99999 };

export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
export const SITE_NAME = "ResuAI";
export const SITE_DESCRIPTION = "AI-powered resume analysis, ATS scoring, cover letters, interview prep & job tracking.";

export const FALLBACK: import("@/types").AnalysisResult = {
  overallScore:79, atsScore:82, matchScore:71, roleFit:76, readabilityScore:84, impactScore:68,
  summary:"Strong frontend fundamentals with measurable impact. Add cloud/DevOps depth and quantified metrics to target senior roles.",
  strengths:["Excellent React ecosystem depth","Clear project ownership language","ATS-friendly clean structure"],
  weaknesses:["Cloud/DevOps absent in 78% of target JDs","No mentoring evidence","Missing quantified business impact"],
  suggestions:["Add 3-line targeted summary","Rewrite bullets: Action+What+Result+Metric","Add Core Technologies section with cloud tools"],
  keywords:[
    {word:"React",present:true},{word:"TypeScript",present:true},{word:"Next.js",present:true},
    {word:"AWS",present:false},{word:"Docker",present:false},{word:"CI/CD",present:true},
    {word:"GraphQL",present:false},{word:"Jest",present:true},{word:"Node.js",present:false},
    {word:"Agile",present:true},{word:"REST API",present:true},{word:"PostgreSQL",present:false},
  ],
  skills:[{skill:"Frontend",score:88},{skill:"Backend",score:52},{skill:"DevOps",score:31},{skill:"Leadership",score:64},{skill:"Communication",score:78},{skill:"Architecture",score:55}],
  sectionScores:[
    {section:"Summary",score:45,note:"Missing — add a tailored 3-line summary"},
    {section:"Experience",score:82,note:"Strong verbs, needs metrics"},
    {section:"Skills",score:71,note:"Add cloud/infra tools"},
    {section:"Education",score:88,note:"Well formatted"},
    {section:"Projects",score:76,note:"Add live links and stack"},
  ],
  tone:"Professional", lengthRating:"Optimal (1.8 pages)", formattingScore:87,
};