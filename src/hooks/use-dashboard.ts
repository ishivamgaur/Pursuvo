"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useSession } from "next-auth/react";

export type WorkspaceTab = "assistant" | "tracker" | "resumes";
export type EmailTone = "casual" | "professional" | "direct";
export type EmailLength = "short" | "detailed";

export function useDashboard() {
  const { data: session } = useSession();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>("assistant");
  const [resumes, setResumes] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(false);
  const [loadingApplications, setLoadingApplications] = useState(false);

  const [jobInput, setJobInput] = useState("");
  const [screenshotBase64, setScreenshotBase64] = useState<string | null>(null);
  const [screenshotName, setScreenshotName] = useState<string | null>(null);
  const [processingJob, setProcessingJob] = useState(false);
  const [extractedJob, setExtractedJob] = useState<any>(null);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [matchScore, setMatchScore] = useState(0);
  const [matchReason, setMatchReason] = useState("");
  const [emailTone, setEmailTone] = useState<EmailTone>("professional");
  const [emailLength, setEmailLength] = useState<EmailLength>("short");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [regeneratingEmail, setRegeneratingEmail] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [outreachLogs, setOutreachLogs] = useState<string[]>([]);
  const [showOutreachLogs, setShowOutreachLogs] = useState(false);
  const [emailSentSuccess, setEmailSentSuccess] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [trackerSearch, setTrackerSearch] = useState("");
  const [trackerFilter, setTrackerFilter] = useState("all");
  const [previewApp, setPreviewApp] = useState<any | null>(null);
  const [assistantPanel, setAssistantPanel] = useState<"input" | "output">("input");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const screenshotInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback(
    (message: string, type: "success" | "error" | "info" = "success") => {
      setToast({ message, type });
      setTimeout(() => setToast(null), 4000);
    },
    [],
  );

  const fetchResumes = useCallback(async () => {
    setLoadingResumes(true);
    try {
      const res = await fetch("/api/resumes");
      const data = await res.json();
      if (data.resumes) setResumes(data.resumes);
    } catch {
      showToast("Failed to fetch resumes", "error");
    } finally {
      setLoadingResumes(false);
    }
  }, [showToast]);

  const fetchApplications = useCallback(async () => {
    setLoadingApplications(true);
    try {
      const res = await fetch("/api/applications");
      const data = await res.json();
      if (data.applications) setApplications(data.applications);
    } catch {
      showToast("Failed to fetch applications", "error");
    } finally {
      setLoadingApplications(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchResumes();
    fetchApplications();
  }, [session, fetchResumes, fetchApplications]);

  const uploadResumeFile = async (file: File) => {
    if (file.type !== "application/pdf") {
      showToast("Please upload a PDF file only", "error");
      return;
    }
    setLoadingResumes(true);
    showToast(`Parsing ${file.name}...`, "info");
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("/api/resumes", { method: "POST", body: formData });
      const data = await res.json();
      if (data.success) {
        showToast("Resume parsed and saved!");
        fetchResumes();
      } else {
        showToast(data.error || "Failed to process resume", "error");
      }
    } catch {
      showToast("Error uploading file", "error");
    } finally {
      setLoadingResumes(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadResumeFile(file);
  };

  const deleteResume = async (id: string) => {
    if (!confirm("Delete this resume profile?")) return;
    try {
      const res = await fetch(`/api/resumes?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        showToast("Resume deleted");
        fetchResumes();
        if (selectedResumeId === id) setSelectedResumeId("");
      }
    } catch {
      showToast("Failed to delete resume", "error");
    }
  };

  const loadScreenshot = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setScreenshotBase64(reader.result as string);
      setScreenshotName(file.name);
      showToast("Screenshot ready for OCR", "info");
    };
    reader.readAsDataURL(file);
  };

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadScreenshot(file);
  };

  const processJobInput = async () => {
    if (!jobInput && !screenshotBase64) {
      showToast("Add job text or upload a screenshot", "error");
      return;
    }
    setProcessingJob(true);
    setExtractedJob(null);
    setAssistantPanel("output");
    showToast("Analyzing opportunity...", "info");
    try {
      const res = await fetch("/api/extract-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: jobInput,
          image: screenshotBase64,
          tone: emailTone,
          length: emailLength,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setExtractedJob(data.jobData);
        setMatchScore(data.match.score);
        setMatchReason(data.match.reason);
        setSelectedResumeId(data.match.matchedResumeId || "");
        setEmailSubject(data.emailDraft.subject);
        setEmailBody(data.emailDraft.body);
        showToast("Job parsed — review your draft");
      } else {
        showToast(data.error || "Failed to process job", "error");
        setAssistantPanel("input");
      }
    } catch {
      showToast("Server error during parsing", "error");
      setAssistantPanel("input");
    } finally {
      setProcessingJob(false);
    }
  };

  const handleRegenerateEmail = async (
    newTone = emailTone,
    newLength = emailLength,
    overrideResumeId = selectedResumeId,
  ) => {
    if (!extractedJob) return;
    setRegeneratingEmail(true);
    const activeResume = resumes.find((r) => r._id === overrideResumeId) || resumes[0];
    if (!activeResume) {
      showToast("No resume selected", "error");
      setRegeneratingEmail(false);
      return;
    }
    try {
      const res = await fetch("/api/extract-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: `Role: ${extractedJob.role}\nCompany: ${extractedJob.company}\nStack: ${extractedJob.techStack?.join(",")}`,
          tone: newTone,
          length: newLength,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setEmailSubject(data.emailDraft.subject);
        setEmailBody(data.emailDraft.body);
        showToast("Draft refreshed");
      }
    } catch {
      showToast("Failed to regenerate email", "error");
    } finally {
      setRegeneratingEmail(false);
    }
  };

  const sendEmailApplication = async () => {
    if (!extractedJob || !emailSubject || !emailBody) return;
    setSendingEmail(true);
    setShowOutreachLogs(true);
    setOutreachLogs([]);
    setEmailSentSuccess(false);

    const log = (msg: string, delay = 500) =>
      new Promise<void>((resolve) => {
        setTimeout(() => {
          setOutreachLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
          resolve();
        }, delay);
      });

    await log("Preparing Gmail payload...");
    await log(`To: ${extractedJob.email}`);
    const targetResume = resumes.find((r) => r._id === selectedResumeId);
    await log(`Attachment: ${targetResume?.name || "resume.pdf"}`);

    if ((session as { accessToken?: string })?.accessToken) {
      await log("OAuth verified — sending via Gmail API");
    } else {
      await log("No Gmail session — simulator mode", 400);
    }

    try {
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: extractedJob.email,
          subject: emailSubject,
          body: emailBody,
          resumeId: selectedResumeId || "mock-r1",
          company: extractedJob.company,
          role: extractedJob.role,
        }),
      });
      const data = await res.json();
      if (data.success) {
        await log("Sent and logged to tracker");
        setEmailSentSuccess(true);
        showToast("Application sent!");
        fetchApplications();
      } else {
        await log(`Error: ${data.error}`, 300);
        showToast(data.error || "Send failed", "error");
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Network error";
      await log(`Error: ${msg}`, 300);
      showToast("Send failed", "error");
    } finally {
      setSendingEmail(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch("/api/applications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        showToast("Status updated");
        setApplications((prev) =>
          prev.map((app) => (app._id === id ? { ...app, status: newStatus } : app)),
        );
      }
    } catch {
      showToast("Failed to update status", "error");
    }
  };

  const deleteApplication = async (id: string) => {
    if (!confirm("Remove from tracker?")) return;
    try {
      const res = await fetch(`/api/applications?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        showToast("Removed");
        fetchApplications();
      }
    } catch {
      showToast("Failed to delete", "error");
    }
  };

  const stats = useMemo(() => {
    const total = applications.length;
    const applied = applications.filter((a) => a.status === "applied").length;
    const pending = applications.filter((a) => a.status === "pending").length;
    const replied = applications.filter((a) => a.status === "replied").length;
    const interviews = applications.filter((a) => a.status === "interview").length;
    const rejected = applications.filter((a) => a.status === "rejected").length;
    const responseRate = total > 0 ? Math.round(((replied + interviews) / total) * 100) : 0;
    return { total, applied, pending, replied, interviews, rejected, responseRate };
  }, [applications]);

  const workflowActiveStep = useMemo(() => {
    if (emailSentSuccess) return 7;
    if (extractedJob && emailSubject && emailBody) return 6;
    if (extractedJob) return 5;
    if (processingJob) return 3;
    if (jobInput || screenshotBase64) return 2;
    if (resumes.length > 0) return 2;
    return 1;
  }, [
    emailSentSuccess,
    extractedJob,
    emailSubject,
    emailBody,
    processingJob,
    jobInput,
    screenshotBase64,
    resumes.length,
  ]);

  const filteredApps = useMemo(() => {
    return applications.filter((app) => {
      const q = trackerSearch.toLowerCase();
      const matchesSearch =
        app.company.toLowerCase().includes(q) ||
        app.role.toLowerCase().includes(q) ||
        app.email.toLowerCase().includes(q);
      if (trackerFilter === "all") return matchesSearch;
      return matchesSearch && app.status === trackerFilter;
    });
  }, [applications, trackerSearch, trackerFilter]);

  const selectedResume = resumes.find((r) => r._id === selectedResumeId);
  const gmailConnected = !!(session as { accessToken?: string })?.accessToken;

  const resetWorkflow = () => {
    setExtractedJob(null);
    setEmailSentSuccess(false);
    setShowOutreachLogs(false);
    setOutreachLogs([]);
    setAssistantPanel("input");
  };

  return {
    session,
    activeTab,
    setActiveTab,
    resumes,
    applications,
    loadingResumes,
    loadingApplications,
    jobInput,
    setJobInput,
    screenshotBase64,
    setScreenshotBase64,
    screenshotName,
    setScreenshotName,
    processingJob,
    extractedJob,
    setExtractedJob,
    selectedResumeId,
    setSelectedResumeId,
    selectedResume,
    matchScore,
    matchReason,
    emailTone,
    setEmailTone,
    emailLength,
    setEmailLength,
    emailSubject,
    setEmailSubject,
    emailBody,
    setEmailBody,
    regeneratingEmail,
    sendingEmail,
    outreachLogs,
    showOutreachLogs,
    setShowOutreachLogs,
    emailSentSuccess,
    toast,
    trackerSearch,
    setTrackerSearch,
    trackerFilter,
    setTrackerFilter,
    previewApp,
    setPreviewApp,
    assistantPanel,
    setAssistantPanel,
    fileInputRef,
    screenshotInputRef,
    stats,
    workflowActiveStep,
    filteredApps,
    gmailConnected,
    processJobInput,
    handleRegenerateEmail,
    sendEmailApplication,
    handleUpdateStatus,
    deleteApplication,
    handleResumeUpload,
    uploadResumeFile,
    loadScreenshot,
    handleScreenshotChange,
    deleteResume,
    resetWorkflow,
  };
}
