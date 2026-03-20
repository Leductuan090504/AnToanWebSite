import { v4 as uuidv4 } from 'uuid';

// In-memory store for captchas: { captchaId: { answer, expiresAt } }
const captchas = new Map();

// TTL in milliseconds (5 minutes)
const CAPTCHA_TTL = 5 * 60 * 1000;

// Generate a simple math captcha (a + b)
export const generateCaptcha = (req, res) => {
  const a = Math.floor(Math.random() * 10) + 1;
  const b = Math.floor(Math.random() * 10) + 1;
  const question = `What is ${a} + ${b}?`;
  const answer = String(a + b);
  const id = uuidv4();
  const expiresAt = Date.now() + CAPTCHA_TTL;
  captchas.set(id, { answer, expiresAt });

  // Clean up expired captchas lazily
  setTimeout(() => captchas.delete(id), CAPTCHA_TTL + 1000);

  return res.status(200).json({ success: true, captchaId: id, question });
};

export const verifyCaptcha = (captchaId, providedAnswer) => {
  if (!captchaId || !providedAnswer) return false;
  const entry = captchas.get(captchaId);
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) {
    captchas.delete(captchaId);
    return false;
  }
  const ok = String(providedAnswer).trim() === String(entry.answer).trim();
  // Once used, remove captcha
  captchas.delete(captchaId);
  return ok;
};
