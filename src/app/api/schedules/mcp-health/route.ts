import { handleSchedule } from "@vercel/schedules";
import { runMcpHealthCheck } from "@/lib/mcpHealth";

export const dynamic = "force-dynamic";

/**
 * Private Vercel Schedule handler (`mcp-health`, daily at 13:00 UTC).
 * Verifies live Streamable HTTP MCP protocol health, tool metadata optimization,
 * spec parity across /.well-known/mcp.json & /mcp-spec.json, and liveness of
 * active external MCP directory listings (e.g., Glama.ai, GitHub).
 */
export const POST = handleSchedule(async (metadata) => {
  const report = await runMcpHealthCheck();

  const payload = {
    executionId: metadata.executionId,
    scheduledAt: metadata.scheduledAt.toISOString(),
    ...report,
  };

  if (report.failed > 0) {
    console.error("[schedule:mcp-health] FAILED", JSON.stringify(payload));
    throw new Error(
      `MCP health check failed (${report.failed}/${report.totalChecks} checks failed)`
    );
  }

  console.info("[schedule:mcp-health] OK", JSON.stringify(payload));
});
