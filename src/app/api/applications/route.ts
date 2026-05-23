import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { dbConnect } from "@/lib/db";
import Application from "@/models/Application";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || "guest";

    const conn = await dbConnect();
    if (conn) {
      const applications = await Application.find({ userId }).sort({ createdAt: -1 });
      return NextResponse.json({ success: true, applications });
    } else {
      // Mock tracking database for demo simulation
      return NextResponse.json({
        success: true,
        applications: [
          {
            _id: "app-1",
            userId: "guest",
            company: "Stripe",
            role: "Frontend Engineer (Next.js)",
            email: "stripe-hiring@stripe.com",
            resumeUsed: "React_Frontend_Resume.pdf",
            status: "interview",
            generatedSubject: "Frontend Engineer Role - Stripe Application",
            generatedBody: "Hi team, I would love to join your frontend team...",
            createdAt: new Date(Date.now() - 3600000 * 24 * 3),
            updatedAt: new Date(Date.now() - 3600000 * 24 * 1),
          },
          {
            _id: "app-2",
            userId: "guest",
            company: "Vercel",
            role: "Full Stack Engineer",
            email: "jobs@vercel.com",
            resumeUsed: "React_Frontend_Resume.pdf",
            status: "applied",
            generatedSubject: "Full Stack Openings - Application",
            generatedBody: "Hey Vercel crew, huge fan of Next.js and Vercel. Here is my profile...",
            createdAt: new Date(Date.now() - 3600000 * 24 * 1),
            updatedAt: new Date(Date.now() - 3600000 * 24 * 1),
          },
          {
            _id: "app-3",
            userId: "guest",
            company: "Airbnb",
            role: "Senior Backend Developer",
            email: "airbnb-engineering@airbnb.com",
            resumeUsed: "Node_Backend_Resume.pdf",
            status: "rejected",
            generatedSubject: "Backend Dev Openings",
            generatedBody: "Dear Hiring Team, I am writing to express my interest...",
            createdAt: new Date(Date.now() - 3600000 * 24 * 10),
            updatedAt: new Date(Date.now() - 3600000 * 24 * 8),
          },
        ],
      });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch applications" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || "guest";

    const {
      company,
      role,
      email,
      resumeUsed,
      status = "applied",
      subject,
      body,
    } = await req.json();

    if (!company || !role || !email) {
      return NextResponse.json(
        { error: "Missing required fields (company, role, email)" },
        { status: 400 },
      );
    }

    const conn = await dbConnect();
    let newApp = null;

    if (conn) {
      newApp = await Application.create({
        userId,
        company,
        role,
        email,
        resumeUsed,
        status,
        generatedSubject: subject,
        generatedBody: body,
      });
    } else {
      // Return simulated application
      newApp = {
        _id: `mock-app-${Date.now()}`,
        userId,
        company,
        role,
        email,
        resumeUsed,
        status,
        generatedSubject: subject,
        generatedBody: body,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }

    return NextResponse.json({ success: true, application: newApp });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create application" },
      { status: 500 },
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || "guest";

    const { id, status } = await req.json();

    if (!id || !status) {
      return NextResponse.json({ error: "Missing id or status" }, { status: 400 });
    }

    const conn = await dbConnect();
    if (conn) {
      const updated = await Application.findOneAndUpdate(
        { _id: id, userId },
        { status },
        { new: true },
      );
      return NextResponse.json({ success: true, application: updated });
    } else {
      // Mock successful update in-memory
      return NextResponse.json({ success: true, msg: "Simulated status update successful" });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update application" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || "guest";

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing application id" }, { status: 400 });
    }

    const conn = await dbConnect();
    if (conn) {
      await Application.deleteOne({ _id: id, userId });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete application" },
      { status: 500 },
    );
  }
}
