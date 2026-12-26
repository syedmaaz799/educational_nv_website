/** Made from src/settings.ts: the ways to reach NeuralVarsity, the join button, and the sentence about what is still missing. */
import { settings as s } from '../settings';

interface Way { say: string; button: string; to: string }
const onOneLine = (number: string) => number.replace(/\s/g, '\u00a0');

export const ways: Way[] = [];
if (s.whatsapp) ways.push({ say: `WhatsApp ${onOneLine(s.whatsapp)}`, button: 'Write to us on WhatsApp', to: `https://wa.me/${s.whatsapp.replace(/\D/g, '')}` });
if (s.contactEmail) ways.push({ say: s.contactEmail, button: 'Write to us', to: `mailto:${s.contactEmail}` });
if (s.phone) ways.push({ say: onOneLine(s.phone), button: 'Call us', to: `tel:${s.phone.replace(/[^+\d]/g, '')}` });

/** The button in the "How to join" part: the sign-up form, or else the first way to reach you. */
export const join = s.joinLink ? { button: 'Join the program', to: s.joinLink } : ways[0];

/** One friendly sentence for everything that is not known yet. It is empty when nothing is missing. */
const missing = [
  !s.startDate && 'the start date',
  !s.classTimes && 'the class times',
  !s.price && 'the price',
].filter((x): x is string => Boolean(x));
const list = missing.length > 1 ? `${missing.slice(0, -1).join(', ')} and ${missing.at(-1)}` : missing[0];
const them = missing.length > 1 || missing[0] === 'the class times' ? 'them' : 'it';
export const stillSetting = list
  ? `We are still setting ${list}. You will find ${them} here${join ? '' : ', with the link to join'}.`
  : join ? '' : 'You will find the link to join here.';
