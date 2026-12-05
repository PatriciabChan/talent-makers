import { loadEmailDispatchConfig } from "./env";

interface DispatchEnquiryEmailParams {
  to: string[];
  clientName: string;
  clientEmail: string;
  eventDate: string;
  eventDescription: string;
  summary: string;
  talentNames: string[];
  packageNames: string[];
}

/**
 * Sends an enquiry email via Resend if RESEND_API_KEY is configured,
 * otherwise logs the enquiry dispatch cleanly so Firestore still records it.
 */
export async function dispatchEnquiryEmail(
  params: DispatchEnquiryEmailParams
): Promise<{
  status: "sent" | "logged";
  recipients: string[];
  providerNote: string;
}> {
  const recipients = Array.from(
    new Set(params.to.map((e) => e.trim().toLowerCase()).filter(Boolean))
  );
  const { resendApiKey, emailFrom } = loadEmailDispatchConfig();

  if (!resendApiKey || recipients.length === 0) {
    return {
      status: "logged",
      recipients,
      providerNote:
        "Enquiry saved in Firestore with target recipients. Set RESEND_API_KEY in .env.local / Cloud Run to deliver live emails automatically.",
    };
  }

  const subject = `Talent Makers AI Concierge Enquiry from ${params.clientName} (${params.eventDate})`;
  const html = `
    <h2>New Enquiry via Talent Makers AI Concierge</h2>
    <p><strong>Client:</strong> ${params.clientName} (${params.clientEmail})</p>
    <p><strong>Event Date:</strong> ${params.eventDate}</p>
    <p><strong>Matched Artists:</strong> ${params.talentNames.join(", ") || "None"}</p>
    <p><strong>Matched Packages:</strong> ${params.packageNames.join(", ") || "None"}</p>
    <hr />
    <p><strong>Client Request:</strong></p>
    <p>${params.eventDescription}</p>
    <p><strong>AI Concierge Summary:</strong></p>
    <p>${params.summary}</p>
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: emailFrom,
        to: recipients,
        reply_to: params.clientEmail,
        subject,
        html,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return {
        status: "logged",
        recipients,
        providerNote: `Email provider returned ${res.status}; enquiry saved in Firestore (${errText.slice(0, 120)}).`,
      };
    }

    return {
      status: "sent",
      recipients,
      providerNote: `Email sent automatically to ${recipients.join(", ")}.`,
    };
  } catch {
    return {
      status: "logged",
      recipients,
      providerNote:
        "Email provider unreachable; enquiry saved in Firestore with target recipients.",
    };
  }
}
