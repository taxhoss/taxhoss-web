import crypto from "crypto";
import https from "https";
import {
  IRS_MEF_NAMESPACE,
  ParsedMefAck,
  escapeXml,
  parseMefAcknowledgementXml,
} from "@/lib/mef7004Xml";
import { sha256Hex } from "@/lib/mefZip";

export type MefA2aEnvironment = "sandbox_mock" | "ats" | "production";

export const IRS_MEF_A2A_DEFAULTS = {
  atsBaseUrl: "https://la.alt.www4.irs.gov/a2a/mef",
  productionBaseUrl: "https://la.www4.irs.gov/a2a/mef",
  mefHeaderNamespace: "http://www.irs.gov/a2a/mef/MeFHeader.xsd",
  mefTransmitterNamespace: "http://www.irs.gov/a2a/mef/MeFTransmitterService.xsd",
  soapEnvelopeNamespace: "http://schemas.xmlsoap.org/soap/envelope/",
  xopNamespace: "http://www.w3.org/2004/08/xop/include",
} as const;

export interface MefA2aConfig {
  env: MefA2aEnvironment;
  baseUrl: string;
  etin: string;
  efin: string;
  softwareId: string;
  appSysId: string;
  testIndicator: "T" | "P";
  clientCertPem?: string;
  clientKeyPem?: string;
  caBundlePem?: string;
  timeoutMs: number;
}

/**
 * Resolves IRS MeF A2A runtime configuration with strict IRS Pub. 3112 guardrails:
 * - Production MeF transmission ONLY activates when IRS_MEF_ENV=production,
 *   TAXHOSS_ENABLE_LIVE_MEF=true, and mTLS cert + key + ETIN/EFIN are present.
 * - Defaults safely to "sandbox_mock" (builds real MTOM/SOAP envelopes locally
 *   with zero external IRS network calls).
 */
export function getMefA2aConfig(): MefA2aConfig {
  const requested = (process.env.IRS_MEF_ENV ?? "sandbox_mock")
    .trim()
    .toLowerCase();
  const etin = (process.env.IRS_MEF_ETIN ?? "00000").trim();
  const efin = (process.env.IRS_MEF_EFIN ?? "000000").trim();
  const softwareId = (process.env.IRS_MEF_SOFTWARE_ID ?? "00000000").trim();
  const appSysId = (process.env.IRS_MEF_APP_SYS_ID ?? "TAXHOSS01").trim();

  const certB64 = (process.env.IRS_MEF_CLIENT_CERT_PEM_B64 ?? "").trim();
  const keyB64 = (process.env.IRS_MEF_CLIENT_KEY_PEM_B64 ?? "").trim();
  const caB64 = (process.env.IRS_MEF_CA_BUNDLE_PEM_B64 ?? "").trim();

  const clientCertPem = certB64
    ? Buffer.from(certB64, "base64").toString("utf8")
    : undefined;
  const clientKeyPem = keyB64
    ? Buffer.from(keyB64, "base64").toString("utf8")
    : undefined;
  const caBundlePem = caB64
    ? Buffer.from(caB64, "base64").toString("utf8")
    : undefined;

  const hasMtlsCredentials = Boolean(
    clientCertPem &&
      clientKeyPem &&
      /^\d{5}$/.test(etin) &&
      etin !== "00000" &&
      /^\d{6}$/.test(efin) &&
      efin !== "000000"
  );

  let env: MefA2aEnvironment = "sandbox_mock";
  if (
    requested === "production" &&
    process.env.TAXHOSS_ENABLE_LIVE_MEF === "true" &&
    hasMtlsCredentials
  ) {
    env = "production";
  } else if (requested === "ats" && hasMtlsCredentials) {
    env = "ats";
  }

  const customBaseUrl = (process.env.IRS_MEF_A2A_BASE_URL ?? "").trim();
  const baseUrl =
    customBaseUrl ||
    (env === "production"
      ? IRS_MEF_A2A_DEFAULTS.productionBaseUrl
      : IRS_MEF_A2A_DEFAULTS.atsBaseUrl);

  return {
    env,
    baseUrl: baseUrl.replace(/\/$/, ""),
    etin: /^\d{5}$/.test(etin) ? etin : "00000",
    efin: /^\d{6}$/.test(efin) ? efin : "000000",
    softwareId: /^\d{8}$/.test(softwareId) ? softwareId : "00000000",
    appSysId,
    testIndicator: env === "production" ? "P" : "T",
    clientCertPem,
    clientKeyPem,
    caBundlePem,
    timeoutMs: Number(process.env.IRS_MEF_TIMEOUT_MS ?? 30_000),
  };
}

function getJulianDayUtc(date: Date): string {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  const current = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate()
  );
  const day = Math.floor((current - start) / 86_400_000) + 1;
  return String(day).padStart(3, "0");
}

/**
 * Generates an IRS Pub. 4164 compliant 20-character MeF MessageID:
 * [5-digit ETIN][4-digit YYYY][3-digit Julian day DDD][8-char lowercase alphanumeric]
 */
export function generateMefMessageId(
  etin: string = "00000",
  now: Date = new Date()
): string {
  const cleanEtin = /^\d{5}$/.test(etin) ? etin : "00000";
  const year = String(now.getUTCFullYear());
  const julian = getJulianDayUtc(now);
  const rand = crypto
    .randomBytes(6)
    .toString("hex")
    .slice(0, 8)
    .toLowerCase();
  return `${cleanEtin}${year}${julian}${rand}`;
}

export function buildMefSoapHeaderXml(params: {
  messageId: string;
  action: string;
  etin: string;
  appSysId: string;
  testIndicator: "T" | "P";
  timestampIso: string;
}): string {
  return [
    `  <soapenv:Header>`,
    `    <mefh:MeF xmlns:mefh="${IRS_MEF_A2A_DEFAULTS.mefHeaderNamespace}">`,
    `      <mefh:MessageID>${escapeXml(params.messageId)}</mefh:MessageID>`,
    `      <mefh:Action>${escapeXml(params.action)}</mefh:Action>`,
    `      <mefh:Timestamp>${escapeXml(params.timestampIso)}</mefh:Timestamp>`,
    `      <mefh:ETIN>${escapeXml(params.etin)}</mefh:ETIN>`,
    `      <mefh:SessionIndicator>Y</mefh:SessionIndicator>`,
    `      <mefh:TestIndicator>${params.testIndicator}</mefh:TestIndicator>`,
    `      <mefh:AppSysID>${escapeXml(params.appSysId)}</mefh:AppSysID>`,
    `    </mefh:MeF>`,
    `  </soapenv:Header>`,
  ].join("\n");
}

export interface BuiltMtomSendSubmissions {
  messageId: string;
  submissionId: string;
  contentType: string;
  boundary: string;
  soapAction: string;
  soapXml: string;
  bodyBuffer: Buffer;
  zipSha256: string;
}

/**
 * Builds an RFC 2387 MIME multipart/related MTOM/XOP SendSubmissions request
 * attaching the binary Form 7004 submission ZIP (`<SubmissionId>.zip`).
 */
export function buildSendSubmissionsMtomRequest(params: {
  submissionId: string;
  zipBuffer: Buffer;
  etin: string;
  appSysId: string;
  testIndicator: "T" | "P";
  messageId?: string;
  timestampIso?: string;
}): BuiltMtomSendSubmissions {
  const now = params.timestampIso ? new Date(params.timestampIso) : new Date();
  const timestampIso = now.toISOString().replace(/\.\d{3}Z$/, "Z");
  const messageId = params.messageId ?? generateMefMessageId(params.etin, now);
  const action = "SendSubmissions";
  const boundary = `MIMEBoundary_TaxHoss_${crypto.randomBytes(8).toString("hex")}`;
  const rootCid = `rootpart.${messageId}@taxhoss.com`;
  const attachmentCid = `${params.submissionId}.zip@taxhoss.com`;

  const soapXml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<soapenv:Envelope xmlns:soapenv="${IRS_MEF_A2A_DEFAULTS.soapEnvelopeNamespace}" xmlns:mef="${IRS_MEF_A2A_DEFAULTS.mefTransmitterNamespace}" xmlns:xop="${IRS_MEF_A2A_DEFAULTS.xopNamespace}">`,
    buildMefSoapHeaderXml({
      messageId,
      action,
      etin: params.etin,
      appSysId: params.appSysId,
      testIndicator: params.testIndicator,
      timestampIso,
    }),
    `  <soapenv:Body>`,
    `    <mef:SendSubmissionsRequest>`,
    `      <mef:SubmissionDataList>`,
    `        <mef:Cnt>1</mef:Cnt>`,
    `        <mef:SubmissionData>`,
    `          <mef:SubmissionId>${escapeXml(params.submissionId)}</mef:SubmissionId>`,
    `          <mef:ElectronicPostmarkTs>${escapeXml(timestampIso)}</mef:ElectronicPostmarkTs>`,
    `        </mef:SubmissionData>`,
    `      </mef:SubmissionDataList>`,
    `      <mef:SubmissionsAttachmentMTOM>`,
    `        <xop:Include href="cid:${escapeXml(attachmentCid)}"/>`,
    `      </mef:SubmissionsAttachmentMTOM>`,
    `    </mef:SendSubmissionsRequest>`,
    `  </soapenv:Body>`,
    `</soapenv:Envelope>`,
  ].join("\n");

  const part1Headers = [
    `--${boundary}`,
    `Content-Type: application/xop+xml; charset=UTF-8; type="text/xml"`,
    `Content-Transfer-Encoding: 8bit`,
    `Content-ID: <${rootCid}>`,
    ``,
    ``,
  ].join("\r\n");

  const part2Headers = [
    `\r\n--${boundary}`,
    `Content-Type: application/zip`,
    `Content-Transfer-Encoding: binary`,
    `Content-ID: <${attachmentCid}>`,
    `Content-Disposition: attachment; filename="${params.submissionId}.zip"`,
    ``,
    ``,
  ].join("\r\n");

  const closingBoundary = `\r\n--${boundary}--\r\n`;

  const bodyBuffer = Buffer.concat([
    Buffer.from(part1Headers, "utf8"),
    Buffer.from(soapXml, "utf8"),
    Buffer.from(part2Headers, "utf8"),
    params.zipBuffer,
    Buffer.from(closingBoundary, "utf8"),
  ]);

  const contentType = `multipart/related; boundary="${boundary}"; type="application/xop+xml"; start="<${rootCid}>"; start-info="text/xml"`;

  return {
    messageId,
    submissionId: params.submissionId,
    contentType,
    boundary,
    soapAction: `"http://www.irs.gov/a2a/mef/SendSubmissions"`,
    soapXml,
    bodyBuffer,
    zipSha256: sha256Hex(params.zipBuffer),
  };
}

/**
 * Builds an IRS MeF A2A SOAP 1.1 GetAck request envelope for a 20-char SubmissionId.
 */
export function buildGetAckSoapRequest(params: {
  submissionId: string;
  etin: string;
  appSysId: string;
  testIndicator: "T" | "P";
  messageId?: string;
  timestampIso?: string;
}): {
  messageId: string;
  soapAction: string;
  contentType: string;
  soapXml: string;
} {
  const now = params.timestampIso ? new Date(params.timestampIso) : new Date();
  const timestampIso = now.toISOString().replace(/\.\d{3}Z$/, "Z");
  const messageId = params.messageId ?? generateMefMessageId(params.etin, now);

  const soapXml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<soapenv:Envelope xmlns:soapenv="${IRS_MEF_A2A_DEFAULTS.soapEnvelopeNamespace}" xmlns:mef="${IRS_MEF_A2A_DEFAULTS.mefTransmitterNamespace}">`,
    buildMefSoapHeaderXml({
      messageId,
      action: "GetAck",
      etin: params.etin,
      appSysId: params.appSysId,
      testIndicator: params.testIndicator,
      timestampIso,
    }),
    `  <soapenv:Body>`,
    `    <mef:GetAckRequest>`,
    `      <mef:SubmissionId>${escapeXml(params.submissionId)}</mef:SubmissionId>`,
    `    </mef:GetAckRequest>`,
    `  </soapenv:Body>`,
    `</soapenv:Envelope>`,
  ].join("\n");

  return {
    messageId,
    soapAction: `"http://www.irs.gov/a2a/mef/GetAck"`,
    contentType: `text/xml; charset=UTF-8`,
    soapXml,
  };
}

function extractLocalTag(xml: string, localName: string): string | null {
  const re = new RegExp(
    `<(?:[A-Za-z0-9_-]+:)?${localName}(?:\\s[^>]*)?>([^<]*)</(?:[A-Za-z0-9_-]+:)?${localName}>`
  );
  const m = xml.match(re);
  return m ? m[1].trim() : null;
}

export interface SendSubmissionsOutcome {
  ok: boolean;
  env: MefA2aEnvironment;
  messageId: string;
  submissionId: string;
  receiptTimestamp: string | null;
  zipSha256: string;
  mtomBytes: number;
  faultCode?: string;
  faultMessage?: string;
  rawResponseXml?: string;
}

export function parseSendSubmissionsResponse(
  rawXml: string,
  fallbackSubmissionId: string
): {
  ok: boolean;
  submissionId: string;
  receiptTimestamp: string | null;
  faultCode?: string;
  faultMessage?: string;
} {
  const faultString =
    extractLocalTag(rawXml, "faultstring") ??
    extractLocalTag(rawXml, "ErrorMessage");
  const faultCode =
    extractLocalTag(rawXml, "faultcode") ?? extractLocalTag(rawXml, "ErrorCode");

  if (faultString || rawXml.includes("Fault>")) {
    return {
      ok: false,
      submissionId: fallbackSubmissionId,
      receiptTimestamp: null,
      faultCode: faultCode ?? "MEF_SOAP_FAULT",
      faultMessage: faultString ?? "IRS MeF A2A returned a SOAP Fault.",
    };
  }

  const subId = extractLocalTag(rawXml, "SubmissionId") ?? fallbackSubmissionId;
  const ts =
    extractLocalTag(rawXml, "Timestamp") ??
    extractLocalTag(rawXml, "ReceiptTs") ??
    new Date().toISOString();

  return {
    ok: true,
    submissionId: subId,
    receiptTimestamp: ts,
  };
}

export interface GetAckOutcome {
  ok: boolean;
  env: MefA2aEnvironment;
  messageId: string;
  submissionId: string;
  state: "acknowledged" | "pending" | "fault";
  ack?: ParsedMefAck;
  rawAckXml?: string;
  faultCode?: string;
  faultMessage?: string;
}

/**
 * Generates realistic IRS MeF Acknowledgement XML for sandbox/ATS simulation.
 */
export function buildSimulatedIrsAckXml(params: {
  submissionId: string;
  efin: string;
  scenario: "accepted" | "reject_name_control" | "reject_duplicate_ein";
  timestampIso?: string;
}): string {
  const ts = (params.timestampIso ? new Date(params.timestampIso) : new Date())
    .toISOString()
    .replace(/\.\d{3}Z$/, "Z");

  if (params.scenario === "reject_name_control") {
    return [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<AcknowledgementList xmlns="${IRS_MEF_NAMESPACE}">`,
      `  <Count>1</Count>`,
      `  <Acknowledgement>`,
      `    <SubmissionId>${escapeXml(params.submissionId)}</SubmissionId>`,
      `    <EFIN>${escapeXml(params.efin)}</EFIN>`,
      `    <GovernmentCd>IRS</GovernmentCd>`,
      `    <SubmissionTypeCd>7004</SubmissionTypeCd>`,
      `    <AcceptanceStatusTxt>Rejected</AcceptanceStatusTxt>`,
      `    <StatusDt>${ts}</StatusDt>`,
      `    <ValidationErrorList errorCnt="1">`,
      `      <ValidationErrorGrp>`,
      `        <RuleNum>R0000-900-01</RuleNum>`,
      `        <SeverityCd>Reject</SeverityCd>`,
      `        <ErrorMessageTxt>The return type indicated in the return header must match the return type established with the IRS for the EIN, or the Business Name Control does not match IRS records.</ErrorMessageTxt>`,
      `      </ValidationErrorGrp>`,
      `    </ValidationErrorList>`,
      `  </Acknowledgement>`,
      `</AcknowledgementList>`,
    ].join("\n");
  }

  if (params.scenario === "reject_duplicate_ein") {
    return [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<AcknowledgementList xmlns="${IRS_MEF_NAMESPACE}">`,
      `  <Count>1</Count>`,
      `  <Acknowledgement>`,
      `    <SubmissionId>${escapeXml(params.submissionId)}</SubmissionId>`,
      `    <EFIN>${escapeXml(params.efin)}</EFIN>`,
      `    <GovernmentCd>IRS</GovernmentCd>`,
      `    <SubmissionTypeCd>7004</SubmissionTypeCd>`,
      `    <AcceptanceStatusTxt>Rejected</AcceptanceStatusTxt>`,
      `    <StatusDt>${ts}</StatusDt>`,
      `    <ValidationErrorList errorCnt="1">`,
      `      <ValidationErrorGrp>`,
      `        <RuleNum>R0000-932-02</RuleNum>`,
      `        <SeverityCd>Reject</SeverityCd>`,
      `        <ErrorMessageTxt>A Form 7004 extension for this EIN, form code, and tax period has already been accepted by the IRS.</ErrorMessageTxt>`,
      `      </ValidationErrorGrp>`,
      `    </ValidationErrorList>`,
      `  </Acknowledgement>`,
      `</AcknowledgementList>`,
    ].join("\n");
  }

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<AcknowledgementList xmlns="${IRS_MEF_NAMESPACE}">`,
    `  <Count>1</Count>`,
    `  <Acknowledgement>`,
    `    <SubmissionId>${escapeXml(params.submissionId)}</SubmissionId>`,
    `    <EFIN>${escapeXml(params.efin)}</EFIN>`,
    `    <GovernmentCd>IRS</GovernmentCd>`,
    `    <SubmissionTypeCd>7004</SubmissionTypeCd>`,
    `    <AcceptanceStatusTxt>Accepted</AcceptanceStatusTxt>`,
    `    <StatusDt>${ts}</StatusDt>`,
    `  </Acknowledgement>`,
    `</AcknowledgementList>`,
  ].join("\n");
}

function postMtlsSoap(params: {
  url: string;
  contentType: string;
  soapAction: string;
  body: Buffer | string;
  config: MefA2aConfig;
}): Promise<{ statusCode: number; contentType: string; body: Buffer }> {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(params.url);
    const bodyBuf = Buffer.isBuffer(params.body)
      ? params.body
      : Buffer.from(params.body, "utf8");

    const req = https.request(
      {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port ? Number(parsedUrl.port) : 443,
        path: `${parsedUrl.pathname}${parsedUrl.search}`,
        method: "POST",
        timeout: params.config.timeoutMs,
        minVersion: "TLSv1.2",
        cert: params.config.clientCertPem,
        key: params.config.clientKeyPem,
        ca: params.config.caBundlePem,
        headers: {
          "Content-Type": params.contentType,
          SOAPAction: params.soapAction,
          "Content-Length": String(bodyBuf.length),
          "User-Agent": `TaxHoss-MeF-A2A/1.0 (${params.config.appSysId})`,
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => {
          resolve({
            statusCode: res.statusCode ?? 500,
            contentType: String(res.headers["content-type"] ?? ""),
            body: Buffer.concat(chunks),
          });
        });
      }
    );

    req.on("timeout", () => {
      req.destroy(new Error(`IRS MeF A2A request timed out after ${params.config.timeoutMs}ms`));
    });
    req.on("error", reject);
    req.write(bodyBuf);
    req.end();
  });
}

/**
 * Transmits a packaged Form 7004 Submission ZIP to IRS MeF A2A via SendSubmissions
 * (or runs the full MTOM envelope builder in sandbox_mock mode without calling IRS).
 */
export async function sendSubmissionToMef(params: {
  submissionId: string;
  zipBuffer: Buffer;
  config?: MefA2aConfig;
}): Promise<SendSubmissionsOutcome> {
  const config = params.config ?? getMefA2aConfig();
  const built = buildSendSubmissionsMtomRequest({
    submissionId: params.submissionId,
    zipBuffer: params.zipBuffer,
    etin: config.etin,
    appSysId: config.appSysId,
    testIndicator: config.testIndicator,
  });

  if (config.env === "sandbox_mock") {
    const receiptTs = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
    const mockXml = [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<soapenv:Envelope xmlns:soapenv="${IRS_MEF_A2A_DEFAULTS.soapEnvelopeNamespace}" xmlns:mef="${IRS_MEF_A2A_DEFAULTS.mefTransmitterNamespace}">`,
      `  <soapenv:Body>`,
      `    <mef:SendSubmissionsResponse>`,
      `      <mef:SubmissionReceiptList>`,
      `        <mef:Cnt>1</mef:Cnt>`,
      `        <mef:SubmissionReceiptGrp>`,
      `          <mef:SubmissionId>${escapeXml(built.submissionId)}</mef:SubmissionId>`,
      `          <mef:Timestamp>${receiptTs}</mef:Timestamp>`,
      `        </mef:SubmissionReceiptGrp>`,
      `      </mef:SubmissionReceiptList>`,
      `    </mef:SendSubmissionsResponse>`,
      `  </soapenv:Body>`,
      `</soapenv:Envelope>`,
    ].join("\n");

    const parsed = parseSendSubmissionsResponse(mockXml, built.submissionId);
    return {
      ok: parsed.ok,
      env: config.env,
      messageId: built.messageId,
      submissionId: parsed.submissionId,
      receiptTimestamp: parsed.receiptTimestamp,
      zipSha256: built.zipSha256,
      mtomBytes: built.bodyBuffer.length,
      rawResponseXml: mockXml,
    };
  }

  try {
    const httpRes = await postMtlsSoap({
      url: `${config.baseUrl}/SendSubmissions`,
      contentType: built.contentType,
      soapAction: built.soapAction,
      body: built.bodyBuffer,
      config,
    });
    const rawXml = httpRes.body.toString("utf8");
    const parsed = parseSendSubmissionsResponse(rawXml, built.submissionId);
    return {
      ok: httpRes.statusCode >= 200 && httpRes.statusCode < 300 && parsed.ok,
      env: config.env,
      messageId: built.messageId,
      submissionId: parsed.submissionId,
      receiptTimestamp: parsed.receiptTimestamp,
      zipSha256: built.zipSha256,
      mtomBytes: built.bodyBuffer.length,
      faultCode: parsed.faultCode,
      faultMessage: parsed.faultMessage,
      rawResponseXml: rawXml,
    };
  } catch (err) {
    return {
      ok: false,
      env: config.env,
      messageId: built.messageId,
      submissionId: built.submissionId,
      receiptTimestamp: null,
      zipSha256: built.zipSha256,
      mtomBytes: built.bodyBuffer.length,
      faultCode: "MEF_TRANSPORT_ERROR",
      faultMessage:
        err instanceof Error ? err.message : "IRS MeF A2A transport failure.",
    };
  }
}

/**
 * Polls IRS MeF A2A GetAck for a transmitted 20-char SubmissionId and parses
 * any returned <Acknowledgement> XML into structured status + remediation hints.
 */
export async function fetchAckFromMef(params: {
  submissionId: string;
  sandboxScenario?: "accepted" | "reject_name_control" | "reject_duplicate_ein";
  config?: MefA2aConfig;
}): Promise<GetAckOutcome> {
  const config = params.config ?? getMefA2aConfig();
  const built = buildGetAckSoapRequest({
    submissionId: params.submissionId,
    etin: config.etin,
    appSysId: config.appSysId,
    testIndicator: config.testIndicator,
  });

  if (config.env === "sandbox_mock") {
    const rawAckXml = buildSimulatedIrsAckXml({
      submissionId: params.submissionId,
      efin: config.efin,
      scenario: params.sandboxScenario ?? "accepted",
    });
    const parsedAck = parseMefAcknowledgementXml(rawAckXml);
    return {
      ok: true,
      env: config.env,
      messageId: built.messageId,
      submissionId: params.submissionId,
      state: "acknowledged",
      ack: parsedAck,
      rawAckXml,
    };
  }

  try {
    const httpRes = await postMtlsSoap({
      url: `${config.baseUrl}/GetAck`,
      contentType: built.contentType,
      soapAction: built.soapAction,
      body: built.soapXml,
      config,
    });
    const rawText = httpRes.body.toString("utf8");

    // IRS MeF returns a specific fault / empty acknowledgement when ack is not ready yet
    if (
      rawText.includes("MEF00001") ||
      rawText.toLowerCase().includes("acknowledgement not found") ||
      rawText.toLowerCase().includes("no acknowledgement")
    ) {
      return {
        ok: true,
        env: config.env,
        messageId: built.messageId,
        submissionId: params.submissionId,
        state: "pending",
      };
    }

    if (rawText.includes("<Acknowledgement")) {
      const ack = parseMefAcknowledgementXml(rawText);
      return {
        ok: true,
        env: config.env,
        messageId: built.messageId,
        submissionId: params.submissionId,
        state: "acknowledged",
        ack,
        rawAckXml: rawText,
      };
    }

    const faultCode =
      extractLocalTag(rawText, "faultcode") ??
      extractLocalTag(rawText, "ErrorCode") ??
      `HTTP_${httpRes.statusCode}`;
    const faultMessage =
      extractLocalTag(rawText, "faultstring") ??
      extractLocalTag(rawText, "ErrorMessage") ??
      "Unexpected GetAck response from IRS MeF A2A.";

    return {
      ok: false,
      env: config.env,
      messageId: built.messageId,
      submissionId: params.submissionId,
      state: "fault",
      faultCode,
      faultMessage,
    };
  } catch (err) {
    return {
      ok: false,
      env: config.env,
      messageId: built.messageId,
      submissionId: params.submissionId,
      state: "fault",
      faultCode: "MEF_TRANSPORT_ERROR",
      faultMessage:
        err instanceof Error ? err.message : "IRS MeF A2A GetAck transport failure.",
    };
  }
}
