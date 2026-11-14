/**
 * Sample documents. They deliberately include PII the engine can't detect yet
 * (SSNs, cards, IPs, keys) so the gaps are easy to see while building detectors.
 */
export const SAMPLES: { id: string; name: string; text: string }[] = [
  {
    id: 'support',
    name: 'Support ticket',
    text: `Ticket #48213, priority: high

Hi team,

A customer, Jordan Lee, wrote in from jordan.lee@example.com saying her refund never arrived. She asked us to call her back at (555) 123-4567 after 3pm, or on her work line +1 555-987-6543.

She paid with card 4111 1111 1111 1111 and gave her SSN as 123-45-6789 when the agent asked to verify her identity. We should not be collecting that. Please scrub it from the ticket.

Forwarding to billing-escalations@acme.io.

Thanks,
Priya`,
  },
  {
    id: 'hr',
    name: 'HR onboarding note',
    text: `New hire: Marcus Webb
Start date: Monday
Personal email: marcus.webb92@gmail.com
Mobile: 555.204.7781
DOB: 04/12/1991
Home address: 1420 Elm Street, Denton, TX 76201
Passport no. 963545637 (for the Toronto offsite)
Direct deposit IBAN: GB82 WEST 1234 5698 7654 32

Manager: dana.okafor@acme.io, ext. 555-310-0042`,
  },
  {
    id: 'log',
    name: 'Server log',
    text: `2026-11-14T05:12:09Z INFO  auth  login ok user=sam.rivera@acme.io ip=192.168.10.24
2026-11-14T05:12:11Z WARN  auth  retry user=sam.rivera@acme.io ip=10.0.4.17 attempts=3
2026-11-14T05:12:15Z DEBUG sms   send to=+1 555-448-9120 template=otp
2026-11-14T05:13:02Z ERROR deploy env AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE leaked in build output
2026-11-14T05:13:40Z INFO  git   push token=ghp_1234567890abcdefghijklmnopqrstuvwxyz`,
  },
  {
    id: 'prompt',
    name: 'Prompt to an AI assistant',
    text: `Can you help me write a follow-up email? Here's the thread:

From: alex.chen@northwind.co
"Thanks for the call. My cell is 555-672-0193 if anything comes up. The contract should go to legal@northwind.co, and invoices to ap@northwind.co."

Make it friendly but firm about the Friday deadline.`,
  },
]
