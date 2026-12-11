"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { SITE_CONFIG } from "@/lib/config";

interface ParsedFiling {
  entityName: string;
  nameControl: string;
  einRaw: string;
  einMasked: string;
  address: string;
  formNumber: "Form 1065" | "Form 1120-S" | "Form 1120";
  formCode: "09" | "25" | "12";
  taxYear: string;
  extendedDue: string;
  token: string;
  submissionId: string;
}

interface ToolCallItem {
  id: string;
  name: "validate_7004" | "create_checkout_link" | "check_status";
  subtitle: string;
  status: "running" | "done";
  latency: string;
  payload: Record<string, unknown>;
}

interface CheckoutCardState {
  filing: ParsedFiling;
  status: "ready" | "transmitting" | "accepted";
}

interface QuickReplyOption {
  label: string;
  badge?: string;
  value: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  streaming?: boolean;
  tools?: ToolCallItem[];
  checkoutCard?: CheckoutCardState;
  quickReplies?: QuickReplyOption[];
}

const AGENT_CLIENTS = ["ChatGPT", "Claude", "Cursor", "Antigravity"] as const;

const SAMPLE_ENTITIES: QuickReplyOption[] = [
  {
    label: "Acme Ventures LLC",
    badge: "1065",
    value:
      "Acme Ventures LLC, EIN 84-2910456, 100 Congress Ave Austin TX 78701, Partnership 1065",
  },
  {
    label: "Northstar Studio Inc",
    badge: "1120-S",
    value:
      "Northstar Studio Inc, EIN 47-5182903, 55 Water St Brooklyn NY 11201, S-Corp 1120-S",
  },
  {
    label: "Helios AI Corp",
    badge: "1120",
    value:
      "Helios AI Corp, EIN 92-3847120, 548 Market St San Francisco CA 94104, C-Corp 1120",
  },
];

const INITIAL_USER_PROMPT = "Chat, file my LLC's extension?";

function deriveIrsNameControl(entityName: string): string {
  const cleaned = entityName
    .toUpperCase()
    .replace(/^THE\s+/, "")
    .replace(/[^A-Z0-9&-]/g, "");
  return (cleaned.slice(0, 4) || "CORP").padEnd(4, "X").slice(0, 4);
}

function parseFilingFromText(text: string): ParsedFiling {
  const lower = text.toLowerCase();

  let formNumber: ParsedFiling["formNumber"] = "Form 1065";
  let formCode: ParsedFiling["formCode"] = "09";
  let extendedDue = "September 15, 2026";

  if (
    lower.includes("1120-s") ||
    lower.includes("1120s") ||
    lower.includes("s-corp") ||
    lower.includes("s corp")
  ) {
    formNumber = "Form 1120-S";
    formCode = "25";
    extendedDue = "September 15, 2026";
  } else if (
    lower.includes("1120") ||
    lower.includes("c-corp") ||
    lower.includes("c corp")
  ) {
    formNumber = "Form 1120";
    formCode = "12";
    extendedDue = "October 15, 2026";
  }

  const einMatch = text.match(/\b(\d{2})[-\s]?(\d{7})\b/);
  const einRaw = einMatch ? `${einMatch[1]}-${einMatch[2]}` : "84-2910456";
  const einMasked = `${einRaw.slice(0, 3)}••••${einRaw.slice(-3)}`;

  const yearMatch = text.match(/\b(202[4-7])\b/);
  const taxYear = yearMatch ? yearMatch[1] : "2026";

  // Strip leading natural-language command phrases before extracting entity name
  const strippedLead = text
    .replace(
      /^(?:please\s+)?(?:chat,?\s*)?(?:file|submit|extend)(?:\s+a)?(?:\s+202[4-7])?(?:\s+irs)?(?:\s+form\s*7004)?(?:\s+tax)?(?:\s+extension)?(?:\s+for|\s+my)?\s*(?:s-?corp:?|c-?corp:?|llc:?|partnership:?)?\s*/i,
      ""
    )
    .trim();

  const firstClause = strippedLead.split(/,|\bEIN\b|\bein\b/)[0]?.trim() ?? "";

  let entityName = "Acme Ventures LLC";
  const suffixMatch = strippedLead.match(
    /\b([A-Z][A-Za-z0-9&.'\-\s]{1,38}\b(?:LLC|L\.L\.C\.|Inc\.?|Corp\.?|LP|LLP|Partners|Holdings|Studio|Labs))/
  );

  if (firstClause.length >= 2 && firstClause.length <= 48) {
    entityName = firstClause;
  } else if (suffixMatch && suffixMatch[1]) {
    entityName = suffixMatch[1].trim();
  }

  const zipSegment = text
    .split(",")
    .map((s) => s.trim())
    .find((s) => /\b\d{5}\b/.test(s));
  const address = zipSegment
    ? zipSegment
        .replace(
          /\s*(?:Partnership|Form\s*)?(?:1065|1120-?S|1120|C-Corp|S-Corp).*$/i,
          ""
        )
        .trim()
    : "100 Congress Ave, Austin, TX 78701";

  const nameControl = deriveIrsNameControl(entityName);
  const hashSeed =
    ((entityName.length * 131 + Number(einRaw.slice(-4))) % 9000) + 1000;
  const token = `tk_${nameControl.toLowerCase()}${hashSeed.toString(16)}`;
  const submissionId = `74${taxYear}074${String(hashSeed).padStart(4, "0")}00918`;

  return {
    entityName,
    nameControl,
    einRaw,
    einMasked,
    address,
    formNumber,
    formCode,
    taxYear,
    extendedDue,
    token,
    submissionId,
  };
}

function getKnowledgeReply(text: string): string | null {
  const lower = text.toLowerCase();

  if (
    /\b(how much|price|cost|fee|\$9|\$10|taxbandits|expressextension|cheaper)\b/.test(
      lower
    )
  ) {
    return `TaxHoss.com charges ${SITE_CONFIG.priceDisplay} flat per Form 7004 filing — roughly half the $19.95 charged by TaxBandits or ExpressExtension — with no account signup or API keys. Drop your business name, EIN, and address whenever you're ready to test the live flow.`;
  }

  if (/\b(signature|sign|8879)\b/.test(lower)) {
    return "IRS Form 7004 does not require a taxpayer signature or Form 8879-PE, which is why you can review the filled form and transmit in ~20 seconds right from your phone. Want to test it with a sample LLC or your own entity details?";
  }

  if (/\b(owe|balance due|payment|state|california|texas|delaware)\b/.test(lower)) {
    return "V1 covers federal $0 balance-due Form 7004 extensions (Form 1065 Partnerships, Form 1120-S S-Corps, and Form 1120 C-Corps). Form 7004 extends time to file, not time to pay — if a C-Corp owes tax, you remit directly via IRS Direct Pay or EFTPS. Ready to run a Form 7004 preview?";
  }

  if (/\b(live|ready|certified|authorized|irs|real|waitlist)\b/.test(lower)) {
    return "This hero chat is an interactive preview while TaxHoss.com completes IRS MeF ATS certification (Pre-Launch / Early Access). Nothing typed here leaves your browser — join the waitlist above and we'll email you the moment our Production ETIN goes live.";
  }

  if (
    /\b(file|extension|7004)\b/.test(lower) &&
    !/\d{2}[-\s]?\d{7}/.test(text) &&
    !/(llc|inc|corp|1065|1120|studio|labs|ventures)/i.test(text)
  ) {
    return `Ok — we're going to use TaxHoss.com (${SITE_CONFIG.priceDisplay} flat, zero account needed) to file your IRS Form 7004 extension. Reply with your entity name, EIN, address, and form type — or click a sample below to see every step.`;
  }

  return null;
}

export function InteractiveTaxChat() {
  const [selectedClient, setSelectedClient] =
    useState<(typeof AGENT_CLIENTS)[number]>("ChatGPT");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [expandedTools, setExpandedTools] = useState<Record<string, boolean>>({});
  const [expandedPdf, setExpandedPdf] = useState<Record<string, boolean>>({});
  const [consentMap, setConsentMap] = useState<Record<string, boolean>>({});
  const [hasAutoPlayed, setHasAutoPlayed] = useState(false);

  const threadRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const intervalsRef = useRef<number[]>([]);
  const msgCounterRef = useRef(0);

  function nextId(prefix: string): string {
    msgCounterRef.current += 1;
    return `${prefix}_${msgCounterRef.current}`;
  }

  function clearAllTimers() {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    intervalsRef.current.forEach((id) => window.clearInterval(id));
    timersRef.current = [];
    intervalsRef.current = [];
  }

  function schedule(fn: () => void, ms: number): number {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }

  useEffect(() => {
    if (!threadRef.current) return;
    threadRef.current.scrollTo({
      top: threadRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  function streamAssistantText(
    messageId: string,
    fullText: string,
    onDone?: () => void
  ) {
    let idx = 0;
    const step = 4;
    const intervalId = window.setInterval(() => {
      idx = Math.min(fullText.length, idx + step);
      const slice = fullText.slice(0, idx);
      const finished = idx >= fullText.length;

      setMessages((prev) =>
        prev.map(
          (m): ChatMessage =>
            m.id === messageId
              ? { ...m, text: slice, streaming: !finished }
              : m
        )
      );

      if (finished) {
        window.clearInterval(intervalId);
        onDone?.();
      }
    }, 14);
    intervalsRef.current.push(intervalId);
  }

  function startOpeningSequence(autoContinueFullDemo = false) {
    clearAllTimers();
    setMessages([]);
    setExpandedTools({});
    setExpandedPdf({});
    setConsentMap({});
    setIsBusy(true);

    const userMsgId = nextId("user");
    const introReplyId = nextId("asst");
    const introText = `Ok — we're going to use TaxHoss.com (${SITE_CONFIG.priceDisplay} flat, no account signup) to e-file your federal IRS Form 7004 extension. Drop your business name, EIN, and address — or tap a sample below to watch every step live.`;

    const initialUserMsg: ChatMessage = {
      id: userMsgId,
      role: "user",
      text: "",
      streaming: true,
    };
    setMessages([initialUserMsg]);

    let uIdx = 0;
    const typeUser = window.setInterval(() => {
      uIdx = Math.min(INITIAL_USER_PROMPT.length, uIdx + 2);
      const slice = INITIAL_USER_PROMPT.slice(0, uIdx);
      const done = uIdx >= INITIAL_USER_PROMPT.length;

      setMessages((prev) =>
        prev.map(
          (m): ChatMessage =>
            m.id === userMsgId ? { ...m, text: slice, streaming: !done } : m
        )
      );

      if (done) {
        window.clearInterval(typeUser);
        schedule(() => {
          const introMsg: ChatMessage = {
            id: introReplyId,
            role: "assistant",
            text: "",
            streaming: true,
          };
          setMessages((prev) => [...prev, introMsg]);

          streamAssistantText(introReplyId, introText, () => {
            setMessages((prev) =>
              prev.map(
                (m): ChatMessage =>
                  m.id === introReplyId
                    ? { ...m, quickReplies: SAMPLE_ENTITIES }
                    : m
              )
            );
            setIsBusy(false);

            if (autoContinueFullDemo) {
              schedule(() => {
                runEntityTurn(SAMPLE_ENTITIES[0].value, true);
              }, 600);
            }
          });
        }, 250);
      }
    }, 24);

    intervalsRef.current.push(typeUser);
  }

  useEffect(() => {
    if (!hasAutoPlayed) {
      setHasAutoPlayed(true);
      startOpeningSequence(false);
    }
    return () => clearAllTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function runEntityTurn(userText: string, autoClickApplePay = false) {
    const trimmed = userText.trim();
    if (!trimmed) return;

    setIsBusy(true);

    const userMsgId = nextId("user");
    const newUserMsg: ChatMessage = {
      id: userMsgId,
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [
      ...prev.map(
        (m): ChatMessage =>
          m.quickReplies ? { ...m, quickReplies: undefined } : m
      ),
      newUserMsg,
    ]);

    const qaReply = getKnowledgeReply(trimmed);
    if (qaReply) {
      const qaId = nextId("asst");
      schedule(() => {
        const qaMsg: ChatMessage = {
          id: qaId,
          role: "assistant",
          text: "",
          streaming: true,
        };
        setMessages((prev) => [...prev, qaMsg]);
        streamAssistantText(qaId, qaReply, () => {
          setMessages((prev) =>
            prev.map(
              (m): ChatMessage =>
                m.id === qaId ? { ...m, quickReplies: SAMPLE_ENTITIES } : m
            )
          );
          setIsBusy(false);
        });
      }, 240);
      return;
    }

    const filing = parseFilingFromText(trimmed);
    const asstId = nextId("asst");
    const validateToolId = nextId("tool_val");
    const checkoutToolId = nextId("tool_chk");

    const validateToolRunning: ToolCallItem = {
      id: validateToolId,
      name: "validate_7004",
      subtitle: `${filing.nameControl} · ${filing.formNumber} (Code ${filing.formCode})`,
      status: "running",
      latency: "140ms",
      payload: {
        endpoint: "https://mcp.taxhoss.com/mcp",
        stateless_zero_pii: true,
        valid: true,
        entity_name: filing.entityName,
        irs_name_control: filing.nameControl,
        ein_format: "valid",
        form_code: filing.formCode,
        return_type: filing.formNumber,
        extended_due_date: filing.extendedDue,
        signature_required: false,
      },
    };

    const validateToolDone: ToolCallItem = {
      ...validateToolRunning,
      status: "done",
    };

    const checkoutToolRunning: ToolCallItem = {
      id: checkoutToolId,
      name: "create_checkout_link",
      subtitle: `taxhoss.com/7004/${filing.token}`,
      status: "running",
      latency: "95ms",
      payload: {
        checkout_url: `https://taxhoss.com/7004/${filing.token}`,
        price_usd: SITE_CONFIG.priceUsd,
        expires_in_seconds: 1800,
        account_required: false,
        irc_7216_consent_required: true,
      },
    };

    const checkoutToolDone: ToolCallItem = {
      ...checkoutToolRunning,
      status: "done",
    };

    schedule(() => {
      const toolMsg: ChatMessage = {
        id: asstId,
        role: "assistant",
        text: "",
        tools: [validateToolRunning],
      };
      setMessages((prev) => [...prev, toolMsg]);
    }, 240);

    schedule(() => {
      setMessages((prev) =>
        prev.map(
          (m): ChatMessage =>
            m.id === asstId
              ? { ...m, tools: [validateToolDone, checkoutToolRunning] }
              : m
        )
      );
    }, 900);

    schedule(() => {
      setMessages((prev) =>
        prev.map(
          (m): ChatMessage =>
            m.id === asstId
              ? {
                  ...m,
                  streaming: true,
                  tools: [validateToolDone, checkoutToolDone],
                }
              : m
        )
      );

      const summaryText = `Validated ${filing.entityName} via TaxHoss.com (IRS Name Control ${filing.nameControl}, ${filing.formNumber} Code ${filing.formCode}). Review your filled Form 7004 below and tap Apple Pay for ${SITE_CONFIG.priceDisplay} to e-file directly to the IRS:`;

      streamAssistantText(asstId, summaryText, () => {
        setConsentMap((prev) => ({ ...prev, [asstId]: true }));
        const readyCard: CheckoutCardState = { filing, status: "ready" };
        setMessages((prev) =>
          prev.map(
            (m): ChatMessage =>
              m.id === asstId ? { ...m, checkoutCard: readyCard } : m
          )
        );
        setIsBusy(false);

        if (autoClickApplePay) {
          schedule(() => {
            handleApplePayClick(asstId, filing);
          }, 1050);
        }
      });
    }, 1520);
  }

  function handleApplePayClick(cardMessageId: string, filing: ParsedFiling) {
    setIsBusy(true);
    setMessages((prev) =>
      prev.map(
        (m): ChatMessage =>
          m.id === cardMessageId && m.checkoutCard
            ? {
                ...m,
                checkoutCard: {
                  filing: m.checkoutCard.filing,
                  status: "transmitting",
                },
              }
            : m
      )
    );

    const ackMsgId = nextId("asst_ack");
    const statusToolId = nextId("tool_ack");

    const statusToolRunning: ToolCallItem = {
      id: statusToolId,
      name: "check_status",
      subtitle: `Submission ${filing.submissionId}`,
      status: "running",
      latency: "310ms",
      payload: {
        filing_id: filing.token,
        irs_mef_status: "accepted (demo simulation)",
        irs_submission_id: filing.submissionId,
        extended_due_date: filing.extendedDue,
        receipt_pdf_emailed: true,
      },
    };

    const statusToolDone: ToolCallItem = {
      ...statusToolRunning,
      status: "done",
    };

    schedule(() => {
      const ackMsg: ChatMessage = {
        id: ackMsgId,
        role: "assistant",
        text: "",
        tools: [statusToolRunning],
      };
      setMessages((prev) => [
        ...prev.map(
          (m): ChatMessage =>
            m.id === cardMessageId && m.checkoutCard
              ? {
                  ...m,
                  checkoutCard: {
                    filing: m.checkoutCard.filing,
                    status: "accepted",
                  },
                }
              : m
        ),
        ackMsg,
      ]);
    }, 820);

    schedule(() => {
      setMessages((prev) =>
        prev.map(
          (m): ChatMessage =>
            m.id === ackMsgId
              ? { ...m, streaming: true, tools: [statusToolDone] }
              : m
        )
      );

      const doneText = `Done — IRS Form 7004 accepted (demo simulation). Your ${filing.formNumber} filing deadline for ${filing.entityName} is now ${filing.extendedDue}, and your official IRS Accepted PDF receipt is emailed automatically.`;

      streamAssistantText(ackMsgId, doneText, () => {
        setIsBusy(false);
      });
    }, 1450);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!inputValue.trim() || isBusy) return;
    const text = inputValue;
    setInputValue("");
    runEntityTurn(text, false);
  }

  return (
    <div className="mx-auto mt-9 w-full max-w-4xl text-left">
      <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#121512]/95 shadow-2xl shadow-black/60 backdrop-blur-xl">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-black/50 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-2 w-2 rounded-full bg-volt shadow-[0_0_10px_#99ff4b]" />
            <span className="text-xs font-medium text-white">
              {selectedClient}
            </span>
            <span className="rounded-full border border-volt/30 bg-volt/10 px-2.5 py-0.5 font-mono text-[10px] text-volt">
              TaxHoss.com MCP
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Client Switcher */}
            <div className="flex items-center gap-0.5 rounded-full border border-white/15 bg-white/[0.04] p-0.5">
              {AGENT_CLIENTS.map((client) => {
                const active = selectedClient === client;
                return (
                  <button
                    key={client}
                    type="button"
                    onClick={() => setSelectedClient(client)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                      active
                        ? "bg-white text-night"
                        : "text-white/65 hover:text-white"
                    }`}
                  >
                    {client}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => startOpeningSequence(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-volt/50 bg-volt/15 px-3 py-1 text-[11px] font-medium text-volt transition hover:bg-volt hover:text-night"
            >
              <span>▶</span>
              <span>Auto-play 20s flow</span>
            </button>

            <button
              type="button"
              onClick={() => startOpeningSequence(false)}
              className="rounded-full border border-white/20 px-2.5 py-1 text-[11px] text-white/75 transition hover:border-white/40 hover:text-white"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Live Scrollable Multi-Turn Thread */}
        <div
          ref={threadRef}
          className="max-h-[480px] min-h-[280px] space-y-5 overflow-y-auto p-4 sm:p-6"
        >
          {messages.map((msg) => {
            if (msg.role === "user") {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-xl rounded-2xl rounded-tr-sm border border-white/15 bg-white/10 px-4 py-3 text-sm leading-relaxed text-white">
                    <span>{msg.text}</span>
                    {msg.streaming && (
                      <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-volt align-middle" />
                    )}
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="space-y-3">
                {/* Assistant Header Row */}
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-volt/40 bg-volt/15 text-volt">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1" />
                    </svg>
                  </span>
                  <span className="text-xs font-medium text-white">
                    {selectedClient}
                  </span>
                  <span className="font-mono text-[11px] text-white/55">
                    · via TaxHoss.com
                  </span>
                </div>

                <div className="ml-0 space-y-3 sm:ml-8">
                  {/* Collapsible MCP Tool Pills */}
                  {msg.tools && msg.tools.length > 0 && (
                    <div className="space-y-2">
                      {msg.tools.map((tool) => {
                        const isOpen = !!expandedTools[tool.id];
                        return (
                          <div
                            key={tool.id}
                            className="overflow-hidden rounded-xl border border-white/15 bg-black/45"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedTools((prev) => ({
                                  ...prev,
                                  [tool.id]: !prev[tool.id],
                                }))
                              }
                              className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs transition hover:bg-white/[0.04]"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <span className="font-mono text-white/55">
                                  {isOpen ? "▾" : "▸"}
                                </span>
                                <span className="font-mono text-[11px] text-white/65">
                                  TaxHoss.com
                                </span>
                                <code className="font-mono text-volt">
                                  {tool.name}
                                </code>
                                <span className="hidden truncate font-mono text-[11px] text-white/60 sm:inline">
                                  {tool.subtitle}
                                </span>
                              </div>
                              <span
                                className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                                  tool.status === "done"
                                    ? "bg-volt/15 text-volt"
                                    : "animate-pulse bg-white/15 text-white"
                                }`}
                              >
                                {tool.status === "done"
                                  ? `✓ Done · ${tool.latency}`
                                  : "Running..."}
                              </span>
                            </button>

                            {isOpen && (
                              <div className="border-t border-white/10 bg-black/65 p-3.5 font-mono text-[11px] text-volt/90">
                                <pre className="overflow-x-auto">
                                  {JSON.stringify(tool.payload, null, 2)}
                                </pre>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Streamed Assistant Text */}
                  {msg.text && (
                    <p className="text-sm leading-relaxed text-white/90">
                      {msg.text}
                      {msg.streaming && (
                        <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-volt align-middle" />
                      )}
                    </p>
                  )}

                  {/* Quick-Reply Entity Chips */}
                  {msg.quickReplies && msg.quickReplies.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {msg.quickReplies.map((qr) => (
                        <button
                          key={qr.label}
                          type="button"
                          disabled={isBusy}
                          onClick={() => runEntityTurn(qr.value, false)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-volt/40 bg-volt/10 px-3.5 py-1.5 text-xs font-medium text-white transition hover:border-volt hover:bg-volt hover:text-night disabled:opacity-50"
                        >
                          <span>{qr.label}</span>
                          {qr.badge && (
                            <span className="font-mono text-[10px] opacity-80">
                              {qr.badge}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Inline High-Contrast Form 7004 + Apple Pay Card */}
                  {msg.checkoutCard && (
                    <div className="overflow-hidden rounded-xl border border-stone60 bg-white text-night shadow-xl">
                      {msg.checkoutCard.status !== "accepted" ? (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-borderGrey bg-stone20 px-4 py-3">
                            <div className="flex items-center gap-2">
                              <span className="flex h-6 w-6 items-center justify-center rounded bg-night font-mono text-[10px] font-semibold text-white">
                                IRS
                              </span>
                              <div>
                                <p className="text-xs font-semibold text-night">
                                  TaxHoss.com · IRS Form 7004 Checkout
                                </p>
                                <p className="font-mono text-[10px] text-inkMuted">
                                  https://taxhoss.com/7004/
                                  {msg.checkoutCard.filing.token}
                                </p>
                              </div>
                            </div>
                            <span className="rounded-full bg-mint px-2.5 py-0.5 font-mono text-[11px] font-medium text-night">
                              Code {msg.checkoutCard.filing.formCode} · 6-Mo
                              Extension
                            </span>
                          </div>

                          <div className="grid gap-x-6 gap-y-2.5 p-4 text-xs sm:grid-cols-2">
                            <div>
                              <span className="block font-mono text-[10px] uppercase text-inkMuted">
                                Entity &amp; Name Control
                              </span>
                              <span className="font-medium text-night">
                                {msg.checkoutCard.filing.entityName}{" "}
                                <span className="ml-1 rounded bg-stone20 px-1.5 py-0.5 font-mono text-[10px] text-forest">
                                  {msg.checkoutCard.filing.nameControl}
                                </span>
                              </span>
                            </div>
                            <div>
                              <span className="block font-mono text-[10px] uppercase text-inkMuted">
                                EIN · Tax Year
                              </span>
                              <span className="font-mono font-medium text-night">
                                {msg.checkoutCard.filing.einMasked} · TY{" "}
                                {msg.checkoutCard.filing.taxYear}
                              </span>
                            </div>
                            <div>
                              <span className="block font-mono text-[10px] uppercase text-inkMuted">
                                Extended Due Date
                              </span>
                              <span className="font-medium text-forest">
                                {msg.checkoutCard.filing.formNumber} →{" "}
                                {msg.checkoutCard.filing.extendedDue}
                              </span>
                            </div>
                            <div>
                              <span className="block font-mono text-[10px] uppercase text-inkMuted">
                                Line 8 Balance · Signature
                              </span>
                              <span className="font-medium text-night">
                                $0.00 (V1) · Not required
                              </span>
                            </div>
                          </div>

                          {expandedPdf[msg.id] && (
                            <div className="mx-4 mb-3 rounded-lg border border-borderGrey bg-stone20 p-3 font-mono text-[11px] text-night">
                              <div className="flex justify-between border-b border-borderGrey pb-1.5 font-semibold">
                                <span>IRS Form 7004 (Preview)</span>
                                <span className="text-[10px] text-inkMuted">
                                  OMB 1545-0233
                                </span>
                              </div>
                              <div className="mt-2 space-y-1">
                                <p>Name: {msg.checkoutCard.filing.entityName}</p>
                                <p>EIN: {msg.checkoutCard.filing.einRaw}</p>
                                <p>Address: {msg.checkoutCard.filing.address}</p>
                                <p>
                                  Part I Line 1 Code: [
                                  {msg.checkoutCard.filing.formCode}] · Line 6–8:
                                  $0 / $0 / $0
                                </p>
                              </div>
                            </div>
                          )}

                          <div className="border-t border-borderGrey bg-stone20/80 px-4 py-3">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                              <div className="space-y-1">
                                <label className="flex cursor-pointer items-center gap-2 text-xs text-inkMuted">
                                  <input
                                    type="checkbox"
                                    checked={consentMap[msg.id] ?? true}
                                    onChange={(e) =>
                                      setConsentMap((prev) => ({
                                        ...prev,
                                        [msg.id]: e.target.checked,
                                      }))
                                    }
                                    className="h-3.5 w-3.5 rounded accent-night"
                                  />
                                  <span>
                                    Accept IRC §7216 self-file consent{" "}
                                    <span className="opacity-65">(demo)</span>
                                  </span>
                                </label>
                                <div className="flex items-center gap-3 text-[11px]">
                                  <span className="font-semibold text-night">
                                    {SITE_CONFIG.priceDisplay}.00 flat
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedPdf((prev) => ({
                                        ...prev,
                                        [msg.id]: !prev[msg.id],
                                      }))
                                    }
                                    className="font-medium text-forest underline underline-offset-2 hover:text-night"
                                  >
                                    {expandedPdf[msg.id]
                                      ? "Hide Form 7004"
                                      : "Preview Form 7004"}
                                  </button>
                                </div>
                              </div>

                              <button
                                type="button"
                                disabled={
                                  !(consentMap[msg.id] ?? true) ||
                                  msg.checkoutCard.status === "transmitting"
                                }
                                onClick={() =>
                                  handleApplePayClick(
                                    msg.id,
                                    msg.checkoutCard!.filing
                                  )
                                }
                                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-night px-5 text-xs font-semibold text-white transition hover:bg-forest disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <svg
                                  aria-hidden="true"
                                  viewBox="0 0 16 16"
                                  className="h-3.5 w-3.5 fill-current"
                                >
                                  <path d="M11.182.008C11.148-.03 9.923.023 8.857 1.18c-1.066 1.156-.902 2.482-.878 2.516s1.52.087 2.475-1.258.762-2.391.728-2.43m3.314 11.733c-.048-.096-2.325-1.234-2.113-3.422s1.675-2.789 1.698-2.854-.597-.79-1.254-1.157a3.7 3.7 0 0 0-1.563-.434c-.108-.003-.483-.095-1.254.116-.508.139-1.653.589-1.968.607-.316.018-1.256-.522-2.267-.665-.647-.125-1.333.131-1.824.328-.49.196-1.422.754-2.074 2.237-.652 1.482-.311 3.83-.067 4.56s.625 1.924 1.273 2.796c.576.984 1.34 1.667 1.659 1.899s1.219.386 1.843.067c.502-.308 1.408-.485 1.766-.472.357.013 1.061.154 1.782.539.571.197 1.111.115 1.652-.105.541-.221 1.324-1.059 2.238-2.758q.52-1.185.473-1.282" />
                                </svg>
                                <span>
                                  {msg.checkoutCard.status === "transmitting"
                                    ? "Transmitting to IRS MeF..."
                                    : `Pay ${SITE_CONFIG.priceDisplay}`}
                                </span>
                              </button>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-3 bg-mint/60 px-4 py-3 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-volt">
                              ✓
                            </span>
                            <div>
                              <p className="font-semibold text-night">
                                Paid {SITE_CONFIG.priceDisplay}.00 · Transmitted
                                to IRS MeF (Demo Simulation)
                              </p>
                              <p className="font-mono text-[10px] text-inkMuted">
                                Submission ID:{" "}
                                {msg.checkoutCard.filing.submissionId}
                              </p>
                            </div>
                          </div>
                          <a
                            href="#waitlist"
                            className="rounded-full bg-night px-4 py-1.5 text-xs font-medium text-white transition hover:bg-forest"
                          >
                            Join Waitlist →
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Interactive Composer */}
        <div className="border-t border-white/10 bg-black/50 p-3.5 sm:p-4">
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-white/20 bg-[#181c18] p-2 transition focus-within:border-volt/60"
          >
            <div className="flex items-center gap-2">
              <label htmlFor="live-chat-composer" className="sr-only">
                Reply to the chatbot with your entity details or a question
              </label>
              <input
                id="live-chat-composer"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isBusy}
                placeholder='Type your LLC & EIN, or ask "How much does it cost?" / "Do I need a signature?"'
                className="min-h-[38px] flex-1 bg-transparent px-2.5 text-sm text-white placeholder:text-white/55 focus:outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isBusy || !inputValue.trim()}
                aria-label="Send message"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-volt text-sm font-bold text-night transition hover:bg-white disabled:opacity-40"
              >
                ↑
              </button>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-2.5 pt-1.5 font-mono text-[10px] text-white/60">
              <span>
                Interactive pre-launch simulation · Nothing leaves your browser
              </span>
              <span>Click any tool pill to inspect MCP JSON</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
