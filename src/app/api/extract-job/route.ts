import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import Resume from "@/models/Resume";
import { extractJobData, matchBestResume, generateApplicationEmail } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || "guest";
    const userName = session?.user?.name || "Developer Candidate";

    const { text, image, tone = "professional", length = "short" } = await req.json();

    if (!text && !image) {
      return NextResponse.json(
        {
          error: "Please provide either job description text or an image screenshot.",
        },
        { status: 400 },
      );
    }

    // 1. Extract job data from text or image
    const jobData = await extractJobData(text || "", image);

    // 2. Fetch user's resumes
    const conn = await dbConnect();
    let resumes = [];
    if (conn) {
      resumes = await Resume.find({ userId });
    } else {
      // Mock resumes for simulation if DB is not active
      resumes = [
        {
          _id: "mock-r1",
          userId: "guest",
          name: "React_Frontend_Resume.pdf",
          type: "frontend",
          skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Redux"],
          parsedText: "Expert frontend developer with 3 years of React experience.",
          createdAt: new Date(),
        },
        {
          _id: "mock-r2",
          userId: "guest",
          name: "Node_Backend_Resume.pdf",
          type: "backend",
          skills: ["Node.js", "Express", "MongoDB", "PostgreSQL", "Docker", "APIs"],
          parsedText: "Backend engineer focused on highly scalable systems and APIs.",
          createdAt: new Date(),
        },
      ];
    }

    // 3. Find the best matching resume
    const formattedResumesForMatching = resumes.map((r: any) => ({
      id: r._id.toString(),
      type: r.type,
      skills: r.skills || [],
      name: r.name,
    }));

    const matchResult = await matchBestResume(jobData, formattedResumesForMatching);

    let selectedResume = resumes.find((r: any) => r._id.toString() === matchResult.matchedResumeId);
    if (!selectedResume && resumes.length > 0) {
      selectedResume = resumes[0];
    }

    // 4. Generate the email draft
    let emailDraft = { subject: "", body: "" };
    if (selectedResume) {
      emailDraft = await generateApplicationEmail(jobData, selectedResume, userName, tone, length);
    } else {
      emailDraft = {
        subject: `Application for ${jobData.role} - ${userName}`,
        body: `Hi Team,\n\nI am interested in the ${jobData.role} position at ${jobData.company}. Please find my profile attached.\n\nBest,\n${userName}`,
      };
    }

    return NextResponse.json({
      success: true,
      jobData,
      match: {
        score: matchResult.score,
        reason: matchResult.reason,
        matchedResumeId: selectedResume?._id || null,
        matchedResumeName: selectedResume?.name || null,
        matchedResumeType: selectedResume?.type || null,
      },
      emailDraft,
      availableResumes: resumes.map((r: any) => ({
        id: r._id,
        name: r.name,
        type: r.type,
      })),
    });
  } catch (error: any) {
    console.error("Error in job extraction pipeline:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process job input" },
      { status: 500 },
    );
  }
}
