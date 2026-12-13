import { maskEin } from "@/lib/draftStore";
import { generateSandboxReceiptPdf } from "@/lib/form7004Ingest";
import { generateForm4868ReceiptPdf } from "@/lib/form4868Ingest";
import {
  MEF_7004_ATS_SCENARIOS,
  generateForm7004MefXml,
  generateMefSubmissionId,
} from "@/lib/mef7004Xml";
import {
  buildManifestForForm4868SubmissionXml,
  validateForm4868MefXml,
} from "@/lib/mef4868Xml";
import {
  fetchAckFromMef,
  getMefA2aConfig,
  sendSubmissionToMef,
} from "@/lib/mefA2aClient";
import { packageMefSubmissionZip } from "@/lib/mefZip";
import { emitPlatformFilingWebhook } from "@/lib/platformWebhooks";
import { sendFilingConfirmationEmail } from "@/lib/resendReceipts";
import {
  listFilingsForWorkerFromDb,
  markFilingAcknowledgedInDb,
  markFilingTransmittedInDb,
} from "@/lib/supabaseFilings";

export interface TransmissionBatchReport {
  env: string;
  scanned: number;
  transmitted: number;
  failed: number;
  items: Array<{
    filing_id: string;
    outcome: "transmitted" | "xsd_failed" | "mef_fault";
    irs_submission_id?: string;
    message_id?: string;
    error?: string;
  }>;
}

export interface AckPollBatchReport {
  env: string;
  scanned: number;
  accepted: number;
  rejected: number;
  pending: number;
  failed: number;
  items: Array<{
    filing_id: string;
    irs_submission_id: string;
    outcome: "irs_accepted" | "irs_rejected" | "pending" | "fault";
    email_sent?: boolean;
    error?: string;
  }>;
}

/**
 * Pulls up to `limit` filings in `paid_queued` status, builds XSD-validated
 * Form 7004 MeF XML + Pub. 4164 ZIP, transmits via SendSubmissions MTOM, and
 * transitions succeeded filings to `transmitted_to_irs`.
 */
export async function runMefTransmissionBatch(
  limit: number = 10
): Promise<TransmissionBatchReport> {
  const config = getMefA2aConfig();
  const queued = await listFilingsForWorkerFromDb("paid_queued", limit);

  const report: TransmissionBatchReport = {
    env: config.env,
    scanned: queued.length,
    transmitted: 0,
    failed: 0,
    items: [],
  };

  for (const record of queued) {
    let submissionId = "";
    let manifestXml = "";
    let submissionXml = "";

    if (record.form_type === "4868") {
      if (!record.mef_submission_xml) {
        report.failed++;
        report.items.push({
          filing_id: record.filing_id,
          outcome: "xsd_failed",
          error: "Missing encrypted Form 4868 MeF XML archive.",
        });
        continue;
      }

      submissionId = generateMefSubmissionId(
        config.efin,
        new Date(),
        record.filing_id.replace(/[^a-z0-9]/gi, "").slice(-7)
      );
      submissionXml = record.mef_submission_xml;
      const builtManifest = buildManifestForForm4868SubmissionXml(
        submissionXml,
        submissionId,
        config.efin
      );
      if (!builtManifest) {
        report.failed++;
        report.items.push({
          filing_id: record.filing_id,
          outcome: "xsd_failed",
          error: "Could not derive Form 4868 manifest from encrypted submission XML.",
        });
        continue;
      }
      manifestXml = builtManifest;

      const xsdCheck = validateForm4868MefXml(manifestXml, submissionXml);
      if (!xsdCheck.valid) {
        report.failed++;
        report.items.push({
          filing_id: record.filing_id,
          outcome: "xsd_failed",
          error:
            xsdCheck.errors[0]?.message ||
            "Form 4868 MeF XSD validation failed.",
        });
        continue;
      }
    } else {
      const d = record.draft;
      const xmlPkg = generateForm7004MefXml(
        {
          entity_name: d.entity_name,
          ein: d.ein,
          name_control: d.derived_name_control,
          form_code: d.form_code,
          tax_year: d.tax_year,
          is_fiscal_year: d.is_fiscal_year,
          tax_year_start: d.tax_year_start,
          tax_year_end: d.tax_year_end,
          address: d.address,
          tentative_tax_usd: d.tentative_tax_usd,
          payments_and_credits_usd: d.payments_and_credits_usd,
        },
        {
          efin: config.efin,
          softwareId: config.softwareId,
          sequenceHint: record.filing_id.replace(/[^a-z0-9]/gi, "").slice(-7),
        }
      );

      if (!xmlPkg.ok || !xmlPkg.xsd_validation.valid) {
        report.failed++;
        report.items.push({
          filing_id: record.filing_id,
          outcome: "xsd_failed",
          error: !xmlPkg.ok
            ? xmlPkg.errors[0]?.message || "Pre-flight validation failed."
            : xmlPkg.xsd_validation.errors[0]?.message ||
              "MeF XSD validation failed.",
        });
        continue;
      }

      submissionId = xmlPkg.submission_id;
      manifestXml = xmlPkg.manifest_xml;
      submissionXml = xmlPkg.submission_xml;
    }

    const packaged = packageMefSubmissionZip(
      submissionId,
      manifestXml,
      submissionXml
    );

    const sendRes = await sendSubmissionToMef({
      submissionId,
      zipBuffer: packaged.zipBuffer,
      config,
    });

    if (!sendRes.ok) {
      report.failed++;
      report.items.push({
        filing_id: record.filing_id,
        outcome: "mef_fault",
        irs_submission_id: submissionId,
        message_id: sendRes.messageId,
        error: `${sendRes.faultCode ?? "FAULT"}: ${sendRes.faultMessage ?? "SendSubmissions failed"}`,
      });
      continue;
    }

    await markFilingTransmittedInDb({
      filingId: record.filing_id,
      irsSubmissionId: sendRes.submissionId,
      submissionXml,
    });

    await emitPlatformFilingWebhook({
      orgId: record.platform_org_id,
      filingId: record.filing_id,
      formNumber: record.form_type,
      event: "filing.transmitted",
      data: {
        status: "transmitted_to_irs",
        irs_submission_id: sendRes.submissionId,
        mef_environment: config.env,
      },
    });

    report.transmitted++;
    report.items.push({
      filing_id: record.filing_id,
      outcome: "transmitted",
      irs_submission_id: sendRes.submissionId,
      message_id: sendRes.messageId,
    });
  }

  return report;
}

/**
 * Polls IRS MeF A2A `GetAck` for filings in `transmitted_to_irs` status,
 * updates accepted/rejected states with encrypted ack archives, and emails
 * official confirmation or rejection-recovery notices via Resend.
 */
export async function runMefAckPollBatch(
  limit: number = 20
): Promise<AckPollBatchReport> {
  const config = getMefA2aConfig();
  const inFlight = await listFilingsForWorkerFromDb("transmitted_to_irs", limit);

  const report: AckPollBatchReport = {
    env: config.env,
    scanned: inFlight.length,
    accepted: 0,
    rejected: 0,
    pending: 0,
    failed: 0,
    items: [],
  };

  for (const record of inFlight) {
    if (!record.irs_submission_id) {
      report.failed++;
      report.items.push({
        filing_id: record.filing_id,
        irs_submission_id: "",
        outcome: "fault",
        error: "Missing irs_submission_id on transmitted_to_irs record.",
      });
      continue;
    }

    const ackScenario =
      record.form_type === "4868"
        ? record.draft.sandbox_scenario === "reject_ssn_name_control"
          ? "reject_name_control"
          : record.draft.sandbox_scenario === "reject_duplicate_ssn"
            ? "reject_duplicate_ein"
            : "accepted"
        : record.draft.sandbox_scenario;

    const ackRes = await fetchAckFromMef({
      submissionId: record.irs_submission_id,
      sandboxScenario: ackScenario,
      config,
    });

    if (!ackRes.ok || ackRes.state === "fault") {
      report.failed++;
      report.items.push({
        filing_id: record.filing_id,
        irs_submission_id: record.irs_submission_id,
        outcome: "fault",
        error: `${ackRes.faultCode ?? "FAULT"}: ${ackRes.faultMessage ?? "GetAck failed"}`,
      });
      continue;
    }

    if (ackRes.state === "pending" || !ackRes.ack || ackRes.ack.status === "unknown") {
      report.pending++;
      report.items.push({
        filing_id: record.filing_id,
        irs_submission_id: record.irs_submission_id,
        outcome: "pending",
      });
      continue;
    }

    const nextStatus = ackRes.ack.status; // "irs_accepted" | "irs_rejected"
    const nowIso = ackRes.ack.timestamp ?? new Date().toISOString();
    const rejectionErrors = ackRes.ack.errors.map((e) => ({
      rule_number: e.rule_number,
      message: e.message,
      remediation: e.remediation,
    }));

    await markFilingAcknowledgedInDb({
      filingId: record.filing_id,
      status: nextStatus,
      acceptedAt: nextStatus === "irs_accepted" ? nowIso : null,
      irsRejectionErrors: rejectionErrors,
      rawAckXml: ackRes.rawAckXml,
    });

    await emitPlatformFilingWebhook({
      orgId: record.platform_org_id,
      filingId: record.filing_id,
      formNumber: record.form_type,
      event: nextStatus === "irs_accepted" ? "filing.accepted" : "filing.rejected",
      data: {
        status: nextStatus,
        irs_submission_id: record.irs_submission_id,
        accepted_at: nextStatus === "irs_accepted" ? nowIso : null,
        extended_due_date: record.draft.extended_due_date,
        irs_rejection_errors: rejectionErrors,
      },
    });

    // Deliver confirmation or rejection email via Resend when configured
    let emailSent = false;
    if (record.draft.receipt_email) {
      try {
        if (record.form_type === "4868") {
          const d = record.draft;
          const fullName = [d.first_name, d.middle_initial, d.last_name]
            .filter(Boolean)
            .join(" ");
          const addressLine = [
            d.address.street,
            d.address.street2,
            `${d.address.city}, ${d.address.state} ${d.address.zip}`,
          ]
            .filter(Boolean)
            .join(", ");

          const pdfBytes =
            nextStatus === "irs_accepted"
              ? await generateForm4868ReceiptPdf({
                  filingId: record.filing_id,
                  authorizationId: record.irs_submission_id,
                  consentedAt: nowIso,
                  taxpayerFullName: fullName,
                  ssnMasked: record.ssn_masked,
                  derivedNameControl: d.derived_name_control,
                  taxYear: d.tax_year,
                  originalDueDate: d.original_due_date,
                  extendedDueDate: d.extended_due_date,
                  addressLine,
                  estimatedTotalTaxUsd: d.estimated_total_tax_usd,
                  totalPaymentsUsd: d.total_payments_usd,
                  balanceDueUsd: d.balance_due_usd,
                  receiptEmail: d.receipt_email,
                  irsSubmissionId: record.irs_submission_id,
                  status: nextStatus,
                  unitPriceUsd: d.price_usd,
                  amountPaidUsd: d.price_usd,
                  paymentMode:
                    config.env === "production" ? "production" : "stripe_test",
                })
              : undefined;

          const mail = await sendFilingConfirmationEmail({
            to: d.receipt_email,
            formNumber: "4868",
            filingId: record.filing_id,
            entityName: fullName,
            formCode: "4868",
            taxYear: d.tax_year,
            extendedDueDate: d.extended_due_date,
            statusLabel:
              nextStatus === "irs_accepted"
                ? "IRS Accepted Confirmation"
                : `IRS Rejected (${rejectionErrors[0]?.rule_number ?? "Action Required"})`,
            amountPaidUsd: d.price_usd,
            mode: config.env === "production" ? "production" : "sandbox",
            pdfBytes,
            pdfFilename: `taxhoss-4868-accepted-${record.filing_id}.pdf`,
          });
          emailSent = mail.sent;
        } else {
          const d = record.draft;
          const addressLine = [
            d.address.street,
            d.address.street2,
            `${d.address.city}, ${d.address.state} ${d.address.zip}`,
          ]
            .filter(Boolean)
            .join(", ");

          const pdfBytes =
            nextStatus === "irs_accepted"
              ? await generateSandboxReceiptPdf({
                  filingId: record.filing_id,
                  authorizationId: record.irs_submission_id,
                  consentedAt: nowIso,
                  signerName: "Authorized Representative",
                  entityName: d.entity_name,
                  einMasked: maskEin(d.ein),
                  derivedNameControl: d.derived_name_control,
                  formCode: d.form_code,
                  formLabel: d.form_label,
                  taxYear: d.tax_year,
                  originalDueDate: d.original_due_date,
                  extendedDueDate: d.extended_due_date,
                  addressLine,
                  receiptEmail: d.receipt_email,
                  irsSubmissionId: record.irs_submission_id,
                  status: nextStatus,
                  unitPriceUsd: d.price_usd,
                  amountPaidUsd: d.price_usd,
                  paymentMode:
                    config.env === "production" ? "production" : "stripe_test",
                })
              : undefined;

          const mail = await sendFilingConfirmationEmail({
            to: d.receipt_email,
            formNumber: "7004",
            filingId: record.filing_id,
            entityName: d.entity_name,
            formCode: d.form_code,
            taxYear: d.tax_year,
            extendedDueDate: d.extended_due_date,
            statusLabel:
              nextStatus === "irs_accepted"
                ? "IRS Accepted Confirmation"
                : `IRS Rejected (${rejectionErrors[0]?.rule_number ?? "Action Required"})`,
            amountPaidUsd: d.price_usd,
            mode: config.env === "production" ? "production" : "sandbox",
            pdfBytes,
            pdfFilename: `taxhoss-7004-accepted-${record.filing_id}.pdf`,
          });
          emailSent = mail.sent;
        }
      } catch {
        emailSent = false;
      }
    }

    if (nextStatus === "irs_accepted") {
      report.accepted++;
    } else {
      report.rejected++;
    }

    report.items.push({
      filing_id: record.filing_id,
      irs_submission_id: record.irs_submission_id,
      outcome: nextStatus,
      email_sent: emailSent,
    });
  }

  return report;
}

/**
 * Runs a full stateless in-memory A2A MTOM dry-run on one of the built-in
 * IRS Form 7004 ATS scenarios: XML -> XSD -> ZIP -> MTOM SendSubmissions -> GetAck -> Parse Ack.
 */
export async function runAtsDryRunPipeline(params: {
  atsScenarioId?: string;
  ackScenario?: "accepted" | "reject_name_control" | "reject_duplicate_ein";
} = {}) {
  const config = getMefA2aConfig();
  const scenario =
    MEF_7004_ATS_SCENARIOS.find((s) => s.id === params.atsScenarioId) ??
    MEF_7004_ATS_SCENARIOS[0];

  const xmlPkg = generateForm7004MefXml(scenario.input, {
    efin: config.efin,
    softwareId: config.softwareId,
    sequenceHint: scenario.id.toLowerCase().replace(/[^a-z0-9]/g, ""),
  });

  if (!xmlPkg.ok) {
    return {
      ok: false as const,
      stage: "xml_generation",
      errors: xmlPkg.errors,
    };
  }

  const packaged = packageMefSubmissionZip(
    xmlPkg.submission_id,
    xmlPkg.manifest_xml,
    xmlPkg.submission_xml
  );

  // Always force sandbox_mock for dry-run so it never transmits to live IRS accidentally
  const dryConfig = { ...config, env: "sandbox_mock" as const };

  const sendRes = await sendSubmissionToMef({
    submissionId: xmlPkg.submission_id,
    zipBuffer: packaged.zipBuffer,
    config: dryConfig,
  });

  const ackRes = await fetchAckFromMef({
    submissionId: sendRes.submissionId,
    sandboxScenario: params.ackScenario ?? "accepted",
    config: dryConfig,
  });

  return {
    ok: sendRes.ok && ackRes.ok && xmlPkg.xsd_validation.valid,
    ats_scenario_id: scenario.id,
    ats_scenario_title: scenario.title,
    submission_id: sendRes.submissionId,
    send_message_id: sendRes.messageId,
    ack_message_id: ackRes.messageId,
    xsd_valid: xmlPkg.xsd_validation.valid,
    xsd_checks_passed: xmlPkg.xsd_validation.checks_passed,
    zip_bytes: packaged.zipBuffer.length,
    zip_sha256: packaged.digests.zip_sha256,
    mtom_bytes: sendRes.mtomBytes,
    ack_state: ackRes.state,
    ack_status: ackRes.ack?.status ?? "unknown",
    ack_errors: ackRes.ack?.errors ?? [],
  };
}
