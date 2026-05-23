import { GoogleGenerativeAI } from "@google/generative-ai";
import Groq from "groq-sdk";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GROQ_API_KEY = process.env.GROQ_API_KEY || "";

// Initialize AI clients
let geminiClient: any = null;
if (GEMINI_API_KEY) {
  try {
    geminiClient = new GoogleGenerativeAI(GEMINI_API_KEY);
  } catch (e) {
    console.error("Failed to initialize Gemini client:", e);
  }
}

let groqClient: any = null;
if (GROQ_API_KEY) {
  try {
    groqClient = new Groq({ apiKey: GROQ_API_KEY });
  } catch (e) {
    console.error("Failed to initialize Groq client:", e);
  }
}

export interface ExtractedJob {
  role: string;
  company: string;
  email: string;
  techStack: string[];
  experienceLevel: string;
}

export interface ResumeData {
  type: string; // 'frontend' | 'backend' | 'mobile' | 'fullstack' | 'general'
  skills: string[];
  summary: string;
}

/**
 * Extracts structured job data from a plain text job description or a base64 screenshot.
 */
export async function extractJobData(
  inputText: string,
  base64Image?: string, // e.g. "data:image/png;base64,..."
): Promise<ExtractedJob> {
  const systemPrompt = `You are a recruiter assistant. Extract the following information from the provided job post:
- role: Job title
- company: Company name (default "Undisclosed Company" if not found)
- email: Recruiter or application email address (very important, search thoroughly)
- techStack: Array of technologies and tools needed
- experienceLevel: Required experience (e.g. "Entry Level", "1-3 years", "Senior", or "Not Specified")

Your response must be JSON only matching this format:
{
  "role": "...",
  "company": "...",
  "email": "...",
  "techStack": ["...", "..."],
  "experienceLevel": "..."
}`;

  // 1. Vision Analysis if image is provided (Gemini only)
  if (base64Image && GEMINI_API_KEY && geminiClient) {
    try {
      const model = geminiClient.getGenerativeModel({ model: "gemini-1.5-flash" });
      const imagePart = {
        inlineData: {
          data: base64Image.split(",")[1] || base64Image,
          mimeType: base64Image.split(";")[0].split(":")[1] || "image/png",
        },
      };

      const prompt = `Here is a screenshot of a job post. Please read it and extract the job details:
${systemPrompt}`;

      const result = await model.generateContent([prompt, imagePart]);
      const responseText = result.response.text();
      return parseJSONResponse<ExtractedJob>(responseText, fallbackHeuristicExtraction(inputText));
    } catch (e) {
      console.error("Gemini Vision extraction failed, falling back to text:", e);
    }
  }

  // 2. Groq Text extraction
  if (GROQ_API_KEY && groqClient) {
    try {
      const response = await groqClient.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Job Post Content:\n${inputText}` },
        ],
        model: "llama-3.3-70b-versatile",
        response_format: { type: "json_object" },
      });

      const responseText = response.choices[0]?.message?.content || "";
      return JSON.parse(responseText);
    } catch (e) {
      console.error("Groq extraction failed, trying Gemini text:", e);
    }
  }

  // 3. Gemini Text extraction
  if (GEMINI_API_KEY && geminiClient) {
    try {
      const model = geminiClient.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `${systemPrompt}\n\nJob Post Content:\n${inputText}`;
      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      return parseJSONResponse<ExtractedJob>(responseText, fallbackHeuristicExtraction(inputText));
    } catch (e) {
      console.error("Gemini Text extraction failed:", e);
    }
  }

  // 4. Mock/Heuristic Fallback
  return fallbackHeuristicExtraction(inputText);
}

/**
 * Parses resume text and identifies its primary stack type and list of skills.
 */
export async function parseResumeText(fileName: string, text: string): Promise<ResumeData> {
  const systemPrompt = `You are a resume parser. Parse this resume and classify it.
Classify its "type" as one of: "frontend", "backend", "fullstack", "mobile", "general".
Extract "skills" as an array of programming languages, frameworks, libraries, and major tools.
Provide a 1-sentence "summary" of the professional experience.

Your response must be JSON only matching this format:
{
  "type": "frontend" | "backend" | "fullstack" | "mobile" | "general",
  "skills": ["...", "..."],
  "summary": "..."
}`;

  if (GROQ_API_KEY && groqClient) {
    try {
      const response = await groqClient.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Resume text:\n${text}` },
        ],
        model: "llama-3.3-70b-versatile",
        response_format: { type: "json_object" },
      });
      return JSON.parse(response.choices[0]?.message?.content || "");
    } catch (e) {
      console.error("Groq resume parsing failed:", e);
    }
  }

  if (GEMINI_API_KEY && geminiClient) {
    try {
      const model = geminiClient.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(`${systemPrompt}\n\nResume text:\n${text}`);
      return parseJSONResponse<ResumeData>(
        result.response.text(),
        fallbackHeuristicResume(fileName, text),
      );
    } catch (e) {
      console.error("Gemini resume parsing failed:", e);
    }
  }

  return fallbackHeuristicResume(fileName, text);
}

/**
 * Matches a job description with available resumes to select the best one.
 */
export async function matchBestResume(
  jobData: ExtractedJob,
  resumes: Array<{ id: string; type: string; skills: string[]; name: string }>,
): Promise<{ matchedResumeId: string; score: number; reason: string }> {
  if (resumes.length === 0) {
    return { matchedResumeId: "", score: 0, reason: "No resumes uploaded yet." };
  }

  const systemPrompt = `You are a recruitment matcher. Match this job with the available candidate resumes.
Return the index (0-based) of the best-matching resume, a match score (0-100), and a concise reason.

Job Description details:
Role: ${jobData.role}
Tech Stack: ${JSON.stringify(jobData.techStack)}

Available Resumes:
${resumes.map((r, i) => `[${i}] Name: ${r.name}, Type: ${r.type}, Skills: ${JSON.stringify(r.skills)}`).join("\n")}

Your response must be JSON only matching this format:
{
  "bestIndex": 0,
  "score": 85,
  "reason": "Explain why this is the best fit in one sentence based on tech stack alignment."
}`;

  if (GROQ_API_KEY && groqClient) {
    try {
      const response = await groqClient.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: "Match now." },
        ],
        model: "llama-3.3-70b-versatile",
        response_format: { type: "json_object" },
      });
      const data = JSON.parse(response.choices[0]?.message?.content || "");
      const index = Math.max(0, Math.min(resumes.length - 1, data.bestIndex));
      return {
        matchedResumeId: resumes[index].id,
        score: data.score,
        reason: data.reason,
      };
    } catch (e) {
      console.error("Groq matching failed:", e);
    }
  }

  if (GEMINI_API_KEY && geminiClient) {
    try {
      const model = geminiClient.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(systemPrompt);
      const data = parseJSONResponse<{ bestIndex: number; score: number; reason: string }>(
        result.response.text(),
        { bestIndex: 0, score: 70, reason: "" },
      );
      const index = Math.max(0, Math.min(resumes.length - 1, data.bestIndex));
      return {
        matchedResumeId: resumes[index].id,
        score: data.score,
        reason: data.reason,
      };
    } catch (e) {
      console.error("Gemini matching failed:", e);
    }
  }

  // Heuristic matching
  let bestIndex = 0;
  let maxScore = 0;
  let bestReason = "";

  resumes.forEach((resume, idx) => {
    let score = 50; // baseline
    const matches: string[] = [];

    // Role type matching
    if (jobData.role.toLowerCase().includes(resume.type.toLowerCase())) {
      score += 30;
      matches.push("role type alignment");
    }

    // Technology match
    jobData.techStack.forEach((tech) => {
      const found = resume.skills.some(
        (s) =>
          s.toLowerCase() === tech.toLowerCase() || s.toLowerCase().includes(tech.toLowerCase()),
      );
      if (found) {
        score += 10;
        matches.push(tech);
      }
    });

    score = Math.min(100, score);
    if (score > maxScore) {
      maxScore = score;
      bestIndex = idx;
      bestReason =
        matches.length > 0
          ? `Matches on ${matches.slice(0, 3).join(", ")}.`
          : `Baseline match for ${resume.type} engineering roles.`;
    }
  });

  return {
    matchedResumeId: resumes[bestIndex].id,
    score: maxScore,
    reason: bestReason,
  };
}

/**
 * Generates a concise, high-conversion email.
 */
export async function generateApplicationEmail(
  job: ExtractedJob,
  resume: { type: string; skills: string[]; parsedText: string; name: string },
  userName: string,
  tone: "casual" | "professional" | "direct" = "professional",
  length: "short" | "detailed" = "short",
): Promise<{ subject: string; body: string }> {
  const systemPrompt = `You are a job application email designer. Write a highly personalized, short, human-like email from a candidate named "${userName}" to a recruiter.

Avoid:
- Robotic greetings ("Dear Hiring Manager", "I am writing to express my interest...")
- Long, winding paragraphs or cover letters
- Fluff, empty buzzwords, or emojis
- Overly formal or generic corporate language

Tone instructions:
- "casual": Sound conversational, like a friendly yet capable peer. Clean, direct, and slightly informal.
- "professional": Polishing but strictly concise, highlighting hard alignment of stack.
- "direct": Ultra-short (2-3 sentences max). State who you are, your top stack match, and why you are reaching out.

Length instructions:
- "short": 3-4 concise sentences, with a bulleted list of 2-3 matching highlights.
- "detailed": 5-6 sentences, highlighting a specific key project matching the requirements.

Candidate Info:
- Skills: ${resume.skills.join(", ")}
- Resume Type: ${resume.type}

Job Details:
- Role: ${job.role}
- Company: ${job.company}
- Stack: ${job.techStack.join(", ")}

Write:
1. A punchy, email Subject that is attractive but realistic (not clickbaity).
2. The Body of the email.

Your response must be JSON only matching this format:
{
  "subject": "...",
  "body": "..."
}`;

  if (GROQ_API_KEY && groqClient) {
    try {
      const response = await groqClient.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: "Generate the email now." },
        ],
        model: "llama-3.3-70b-versatile",
        response_format: { type: "json_object" },
      });
      return JSON.parse(response.choices[0]?.message?.content || "");
    } catch (e) {
      console.error("Groq email generation failed:", e);
    }
  }

  if (GEMINI_API_KEY && geminiClient) {
    try {
      const model = geminiClient.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(systemPrompt);
      return parseJSONResponse<{ subject: string; body: string }>(
        result.response.text(),
        fallbackHeuristicEmail(job, resume, userName, tone, length),
      );
    } catch (e) {
      console.error("Gemini email generation failed:", e);
    }
  }

  return fallbackHeuristicEmail(job, resume, userName, tone, length);
}

// ----------------- Helper Fallbacks -----------------

function parseJSONResponse<T>(text: string, fallback: T): T {
  try {
    const cleaned = text
      .trim()
      .replace(/^```json/i, "")
      .replace(/```$/, "")
      .trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("Error parsing AI JSON, text was:", text, e);
    return fallback;
  }
}

function fallbackHeuristicExtraction(text: string): ExtractedJob {
  const cleaned = text.toLowerCase();

  // Extract email
  const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi;
  const emails = text.match(emailRegex);
  const email = emails && emails.length > 0 ? emails[0] : "recruiter@company.com";

  // Simple company detection
  let company = "Undisclosed Company";
  const companyMatch = text.match(/(?:at|join|company:?)\s+([A-Z][a-zA-Z0-9\s]{2,15})(?:\s+is)?/);
  if (companyMatch && companyMatch[1]) {
    company = companyMatch[1].trim();
  }

  // Simple role matching
  let role = "Software Engineer";
  if (
    cleaned.includes("frontend") ||
    cleaned.includes("front-end") ||
    cleaned.includes("react developer")
  ) {
    role = "Frontend Engineer";
  } else if (
    cleaned.includes("backend") ||
    cleaned.includes("back-end") ||
    cleaned.includes("node developer")
  ) {
    role = "Backend Engineer";
  } else if (
    cleaned.includes("fullstack") ||
    cleaned.includes("full stack") ||
    cleaned.includes("mern")
  ) {
    role = "Full Stack Engineer";
  } else if (
    cleaned.includes("react native") ||
    cleaned.includes("flutter") ||
    cleaned.includes("mobile")
  ) {
    role = "Mobile App Developer";
  }

  // Heuristic tech stack
  const knownTech = [
    "react",
    "next.js",
    "nextjs",
    "vue",
    "angular",
    "typescript",
    "javascript",
    "node.js",
    "nodejs",
    "express",
    "mongodb",
    "postgresql",
    "python",
    "django",
    "fastapi",
    "react native",
    "flutter",
    "swift",
    "kotlin",
    "aws",
    "docker",
    "graphql",
  ];
  const techStack: string[] = [];
  knownTech.forEach((tech) => {
    if (cleaned.includes(tech)) {
      // normalize
      if (tech === "nextjs") techStack.push("Next.js");
      else if (tech === "nodejs") techStack.push("Node.js");
      else techStack.push(tech.charAt(0).toUpperCase() + tech.slice(1));
    }
  });

  if (techStack.length === 0) {
    techStack.push("React", "TypeScript", "Node.js");
  }

  // Experience level
  let experienceLevel = "1-3 years";
  if (cleaned.includes("senior") || cleaned.includes("sr.")) {
    experienceLevel = "Senior (5+ years)";
  } else if (
    cleaned.includes("junior") ||
    cleaned.includes("jr.") ||
    cleaned.includes("intern") ||
    cleaned.includes("fresher")
  ) {
    experienceLevel = "Entry Level";
  }

  return {
    role,
    company,
    email,
    techStack: Array.from(new Set(techStack)),
    experienceLevel,
  };
}

function fallbackHeuristicResume(fileName: string, text: string): ResumeData {
  const cleanedText = text.toLowerCase();
  const cleanedName = fileName.toLowerCase();

  let type = "general";
  if (
    cleanedName.includes("frontend") ||
    cleanedText.includes("frontend") ||
    cleanedText.includes("react")
  ) {
    type = "frontend";
  } else if (
    cleanedName.includes("backend") ||
    cleanedText.includes("backend") ||
    cleanedText.includes("node")
  ) {
    type = "backend";
  } else if (
    cleanedName.includes("mobile") ||
    cleanedText.includes("react native") ||
    cleanedText.includes("flutter")
  ) {
    type = "mobile";
  } else if (
    cleanedName.includes("fullstack") ||
    cleanedText.includes("fullstack") ||
    cleanedText.includes("mern")
  ) {
    type = "fullstack";
  }

  const allSkills = [
    "React",
    "Next.js",
    "TypeScript",
    "Node.js",
    "Express",
    "MongoDB",
    "PostgreSQL",
    "Docker",
    "Tailwind CSS",
    "Redux",
    "React Native",
    "Flutter",
  ];
  const skills = allSkills.filter((skill) => cleanedText.includes(skill.toLowerCase()));

  if (skills.length === 0) {
    skills.push("JavaScript", "React", "HTML5", "CSS3");
  }

  return {
    type,
    skills,
    summary: `Strong developer specializing in ${type} development and building highly performant applications.`,
  };
}

function fallbackHeuristicEmail(
  job: ExtractedJob,
  resume: { type: string; skills: string[]; parsedText: string; name: string },
  userName: string,
  tone: "casual" | "professional" | "direct" = "professional",
  length: "short" | "detailed" = "short",
): { subject: string; body: string } {
  const subject = `${job.role} Application - ${userName}`;

  let body = "";
  if (tone === "casual") {
    body = `Hi team at ${job.company},

I saw your opening for the ${job.role} position and wanted to reach out. I'm a ${resume.type} developer matching your core requirements, specifically with ${job.techStack.slice(0, 3).join(", ")}.

Here are a few quick things about me:
- I've spent the last couple of years building web platforms using ${resume.skills.slice(0, 3).join(", ")}.
- I focus on clean code and building smooth user experiences.

I've attached my resume. Let me know if you'd be open to a quick call to chat about how my skills align with what you're building!

Best,
${userName}`;
  } else if (tone === "direct") {
    body = `Hello,

I'm reaching out regarding your ${job.role} opening at ${job.company}. As a ${resume.type} engineer with strong experience in ${job.techStack.slice(0, 3).join(", ")}, I'm confident I can make an immediate contribution to your team.

I have attached my resume detailing my work. I would love to connect for a brief introductory call.

Sincerely,
${userName}`;
  } else {
    // professional
    body = `Dear Hiring Team,

I am writing to express my strong interest in the ${job.role} opportunity at ${job.company}. With a robust background as a ${resume.type} developer and expertise in ${resume.skills.slice(0, 4).join(", ")}, I believe my skills match the needs of your engineering department.

Key highlights of my background include:
- Expertise in ${job.techStack.slice(0, 3).join(", ")}.
- Proven track record of developing scalable applications.

My resume is attached for your review. I look forward to the opportunity to discuss how my experience aligns with your team's needs.

Sincerely,
${userName}`;
  }

  if (length === "short") {
    // Trim it slightly
    const lines = body.split("\n");
    if (lines.length > 8) {
      body =
        lines.slice(0, 6).join("\n") +
        `\n\nI've attached my resume. Hope to connect soon!\n\nBest,\n${userName}`;
    }
  }

  return { subject, body };
}
