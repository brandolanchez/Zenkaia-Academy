import { EMAIL_FROM } from './config';

export type OutgoingEmail = {
  to: string;
  subject: string;
  html: string;
  text?: string;
  reply_to?: string;
  headers?: Record<string, string>;
  // path = URL pública o firmada que Resend descarga; content = base64
  attachments?: { filename: string; path?: string; content?: string }[];
};

const API = 'https://api.resend.com';

function key() {
  const k = process.env.RESEND_API_KEY;
  if (!k) throw new Error('Falta configurar RESEND_API_KEY.');
  return k;
}

export async function sendEmail(email: OutgoingEmail): Promise<{ id: string }> {
  const res = await fetch(`${API}/emails`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: EMAIL_FROM, ...email, to: [email.to], attachments: email.attachments?.length ? email.attachments : undefined }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || `Resend respondió ${res.status}`);
  return { id: data.id };
}

// Hasta 100 correos por llamada. Si algún correo lleva adjuntos, Resend exige usar /emails uno a uno.
export async function sendBatch(emails: OutgoingEmail[]): Promise<{ ids: (string | null)[]; error?: string }> {
  if (emails.some(e => e.attachments && e.attachments.length > 0)) {
    const ids: (string | null)[] = [];
    let lastError: string | undefined;
    for (const email of emails) {
      try {
        const res = await sendEmail(email);
        ids.push(res.id);
      } catch (err) {
        ids.push(null);
        lastError = err instanceof Error ? err.message : 'Error enviando con adjunto';
      }
    }
    return { ids, error: lastError };
  }

  const res = await fetch(`${API}/emails/batch`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(emails.map(e => ({ from: EMAIL_FROM, ...e, to: [e.to] }))),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { ids: emails.map(() => null), error: data?.message || `Resend respondió ${res.status}` };
  const list: { id: string }[] = data?.data || [];
  return { ids: emails.map((_, i) => list[i]?.id ?? null) };
}

export async function getReceivedEmail(id: string) {
  const res = await fetch(`${API}/emails/receiving/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${key()}` },
  });
  if (!res.ok) throw new Error(`No se pudo leer el correo recibido (${res.status})`);
  return res.json() as Promise<{
    id: string;
    from: string;
    to: string[];
    subject: string;
    html: string | null;
    text: string | null;
    message_id?: string;
    created_at: string;
  }>;
}
