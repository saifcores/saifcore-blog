import { NextResponse } from "next/server";
import { isAdminAuthenticated, unauthorizedResponse } from "@/lib/admin-auth";
import { getGitHubCmsDiagnostics } from "@/lib/github-content";

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorizedResponse();

  const probeWrite = new URL(request.url).searchParams.get("probe") !== "0";
  const diagnostics = await getGitHubCmsDiagnostics({ probeWrite });
  return NextResponse.json(diagnostics);
}
