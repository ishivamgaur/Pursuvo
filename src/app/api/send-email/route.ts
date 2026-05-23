import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import Resume from "@/models/Resume";
import Application from "@/models/Application";

// Helper to base64url encode a string/Buffer
function base64url(buf: Buffer): string {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function POST(req: NextRequest) {
  try {
    const session = (await getServerSession(authOptions)) as any;
    const userId = session?.user?.id || "guest";

    const { to, subject, body, resumeId, company, role } = await req.json();

    if (!to || !subject || !body || !company || !role) {
      return NextResponse.json(
        { error: "Missing required fields (to, subject, body, company, role)" },
        { status: 400 },
      );
    }

    // 1. Fetch the resume details
    const conn = await dbConnect();
    let resumeName = "resume.pdf";
    let resumeData = ""; // Base64 representation

    if (conn && resumeId && !resumeId.startsWith("mock-")) {
      const resume = await Resume.findOne({ _id: resumeId, userId });
      if (resume) {
        resumeName = resume.name;
        resumeData = resume.fileData || "";
      }
    } else {
      // Mock resume fallback for local demo
      resumeName = resumeId === "mock-r2" ? "Node_Backend_Resume.pdf" : "React_Frontend_Resume.pdf";
      // Simulated tiny PDF base64 (empty PDF signature %PDF-1.4...)
      resumeData = Buffer.from(
        "%PDF-1.4\n%âãÏÓ\n1 0 obj\n<<\n/Type /Catalog\n>>\nendobj\nxref\n0 1\n0000000000 65535 f\ntrailer\n<<\n/Size 1\n>>\nstartxref\n0\n%%EOF",
      ).toString("base64");
    }

    const accessToken = session?.accessToken;

    let isMock = true;
    let gmailApiResult = null;

    if (accessToken) {
      // Real Gmail Send Workflow using Google REST APIs!
      isMock = false;
      try {
        // Construct the RFC 2822 MIME message
        const boundary = `pursuvo_boundary_${Date.now()}`;

        let mimeParts = [
          `MIME-Version: 1.0`,
          `To: ${to}`,
          `Subject: ${subject}`,
          `Content-Type: multipart/mixed; boundary="${boundary}"`,
          ``,
          `--${boundary}`,
          `Content-Type: text/plain; charset="UTF-8"`,
          `Content-Transfer-Encoding: 7bit`,
          ``,
          body,
          ``,
        ];

        if (resumeData) {
          mimeParts.push(
            `--${boundary}`,
            `Content-Type: application/pdf; name="${resumeName}"`,
            `Content-Transfer-Encoding: base64`,
            `Content-Disposition: attachment; filename="${resumeName}"`,
            ``,
            resumeData,
            ``,
          );
        }

        mimeParts.push(`--${boundary}--`);
        const rawMime = mimeParts.join("\r\n");
        const encodedRaw = base64url(Buffer.from(rawMime));

        const response = await fetch("https://www.googleapis.com/gmail/v1/users/me/messages/send", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            raw: encodedRaw,
          }),
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData?.error?.message || "Google API Send Error");
        }

        gmailApiResult = await response.json();
      } catch (error: any) {
        console.error("Failed to send real Gmail, falling back to simulator:", error);
        isMock = true; // Fallback to simulated sending
      }
    }

    // 2. Register Application in Database/Tracker
    let savedApp = null;
    if (conn) {
      savedApp = await Application.create({
        userId,
        company,
        role,
        email: to,
        resumeUsed: resumeName,
        status: "applied",
        generatedSubject: subject,
        generatedBody: body,
      });
    } else {
      // In-memory simulated application tracker entry
      savedApp = {
        _id: `mock-app-${Date.now()}`,
        userId,
        company,
        role,
        email: to,
        resumeUsed: resumeName,
        status: "applied",
        generatedSubject: subject,
        generatedBody: body,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }

    return NextResponse.json({
      success: true,
      isMock,
      application: savedApp,
      gmailId: gmailApiResult?.id || null,
      message: isMock
        ? "Application successfully dispatched via Simulator Mode (Visual Logs created)."
        : "Application successfully sent via Gmail API!",
    });
  } catch (error: any) {
    console.error("Error sending email:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process send email" },
      { status: 500 },
    );
  }
}
