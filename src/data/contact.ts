/** The ways to reach NeuralVarsity, made from src/settings.ts. The first one becomes the button in the joining section. */
import { settings as s } from '../settings';

interface Way { say: string; button: string; to: string }
const onOneLine = (number: string) => number.replace(/\s/g, '\u00a0');
export const ways: Way[] = [];
if (s.whatsapp) ways.push({ say: `WhatsApp ${onOneLine(s.whatsapp)}`, button: 'Write to us on WhatsApp', to: `https://wa.me/${s.whatsapp.replace(/\D/g, '')}` });
if (s.contactEmail) ways.push({ say: s.contactEmail, button: 'Write to us', to: `mailto:${s.contactEmail}` });
if (s.phone) ways.push({ say: onOneLine(s.phone), button: 'Call us', to: `tel:${s.phone.replace(/[^+\d]/g, '')}` });
