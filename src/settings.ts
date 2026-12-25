/**
 * THE ONE FILE TO EDIT WHEN YOU HAVE MORE DETAILS
 * ------------------------------------------------
 * Replace `null` with your own text inside quotes, for example:
 *
 *     price: 'Rs. 15,000',
 *
 * Save the file and build the site again. Every place that uses the detail updates by itself.
 */
export const settings = {
  // PART 1. These show "To be announced" on the website until you fill them in.
  price: null as string | null,
  startDate: null as string | null,
  classTimes: null as string | null, // class days, times and time zone
  certificate: null as string | null, // one or two short sentences
  contactEmail: null as string | null,

  // PART 2. When this has a link, a "Join the program" button appears in the joining section.
  // Without it, the button opens WhatsApp, your email or your phone number, if you filled one of them in.
  enrolLink: null as string | null, // must start with https://

  // PART 3. These stay hidden until you fill them in.
  paymentOptions: null as string | null,
  language: null as string | null,
  classSize: null as string | null,
  recordingAccess: null as string | null, // how long students can watch the recorded lessons
  whatYouNeed: null as string | null, // computer, phone, internet
  refunds: null as string | null,
  phone: null as string | null,
  whatsapp: null as string | null, // full number with country code
  socialLinks: [] as { name: string; url: string }[],
  privacyLink: null as string | null,
  termsLink: null as string | null,

  // PART 4. Your web address, for link previews on WhatsApp and social media.
  siteUrl: null as string | null, // for example 'https://www.example.com'
};

export const TBA = 'To be announced';
