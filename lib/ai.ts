async function ask(prompt: string, maxTokens = 1200): Promise<string | null> {
  try {
    const r = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, maxTokens }),
    });
    if (!r.ok) return null;
    const d = await r.json();
    return d.result ?? null;
  } catch { return null; }
}

export async function analyzeResume(filename: string, jd: string) {
  return ask(`You are a top career coach. Analyze resume file "${filename}" against this job description:
${jd || "General software engineering role"}

Return ONLY valid JSON (no markdown fences, no extra text):
{"overallScore":79,"atsScore":82,"matchScore":71,"roleFit":76,"readabilityScore":84,"impactScore":68,
"summary":"<2-sentence personalized summary>",
"strengths":["<s1>","<s2>","<s3>"],
"weaknesses":["<w1>","<w2>","<w3>"],
"suggestions":["<r1>","<r2>","<r3>"],
"keywords":[{"word":"React","present":true},{"word":"TypeScript","present":true},{"word":"AWS","present":false},{"word":"Docker","present":false},{"word":"CI/CD","present":true},{"word":"GraphQL","present":false},{"word":"Jest","present":true},{"word":"Node.js","present":false},{"word":"Agile","present":true},{"word":"REST API","present":true},{"word":"PostgreSQL","present":false},{"word":"Kubernetes","present":false}],
"skills":[{"skill":"Frontend","score":88},{"skill":"Backend","score":52},{"skill":"DevOps","score":31},{"skill":"Leadership","score":64},{"skill":"Communication","score":78},{"skill":"Architecture","score":55}],
"sectionScores":[{"section":"Summary","score":45,"note":"<note>"},{"section":"Experience","score":82,"note":"<note>"},{"section":"Skills","score":71,"note":"<note>"},{"section":"Education","score":88,"note":"<note>"},{"section":"Projects","score":76,"note":"<note>"}],
"tone":"Professional","lengthRating":"Optimal","formattingScore":87}`);
}

export async function genCoverLetter(p: { name:string; role:string; company:string; tone:string; highlights:string; jd:string }) {
  return ask(`Write a ${p.tone} cover letter. Details:
- Applicant: ${p.name||"The Applicant"}
- Role: ${p.role} at ${p.company}
- Highlights: ${p.highlights||"strong engineering skills"}
- JD: ${p.jd||"not provided"}
Return ONLY JSON: {"subject":"<subject>","letter":"<letter with \\n newlines>","tips":["<tip1>","<tip2>","<tip3>"]}`, 900);
}

export async function genInterviewQuestions(role: string, level: string, type: string) {
  return ask(`Generate 5 realistic ${type} interview questions for ${level} ${role}.
Return ONLY JSON array: [{"q":"<question>","category":"<Behavioral|Technical|System Design>","difficulty":"<Easy|Medium|Hard>","hint":"<15-word prep tip>"}]`);
}

export async function evalAnswer(question: string, answer: string) {
  return ask(`Rate this interview answer.
Q: "${question}"
A: "${answer}"
Return ONLY JSON: {"score":<0-100>,"strengths":["<s1>","<s2>"],"improvements":["<i1>","<i2>"],"rewrite":"<stronger sentence>"}`, 500);
}

export async function getJobNextStep(role: string, company: string, stage: string) {
  return ask(`Job: ${role} at ${company}, stage: ${stage}. Give ONE specific actionable next step under 25 words.
Return ONLY JSON: {"suggestion":"<text>"}`, 150);
}

export async function improveSummary(text: string) {
  return ask(`Improve this resume summary to be impactful, quantified, ATS-friendly: "${text}"
Return ONLY JSON: {"improved":"<text>"}`, 300);
}
