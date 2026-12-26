/**
 * THE ONE FILE TO EDIT WHEN YOU HAVE MORE DETAILS
 * ------------------------------------------------
 * Replace `null` with your own text inside quotes, for example:
 *
 *     price: 'Rs. 15,000',
 *
 * Save the file and build the site again. Every place that uses the detail updates by itself.
 * A detail that is still `null` is never shown as an empty line.
 */
export const settings = {
  // PART 1. The most important ones. Until they are filled in, the "How to join" part says kindly
  // that they are still being set.
  startDate: null as string | null,
  classTimes: null as string | null, // class days, times and time zone
  price: null as string | null,
  joinLink: null as string | null, // your sign-up form. It must start with https://

  // PART 2. How people can reach you. If there is no joinLink, the join button uses the first one you fill in.
  whatsapp: null as string | null, // full number with country code
  contactEmail: null as string | null,
  phone: null as string | null,

  // PART 3. These stay hidden until you fill them in.
  paymentOptions: null as string | null,
  language: null as string | null, // the language of the lessons and classes
  classSize: null as string | null,
  certificate: null as string | null, // one or two short sentences
  recordingAccess: null as string | null, // how long students can watch the recorded lessons
  device: null as string | null, // for example: is a phone enough, or do students need a computer?
  refunds: null as string | null,
  socialLinks: [] as { name: string; url: string }[],
  privacyLink: null as string | null,
  termsLink: null as string | null,

  // PART 4. Your web address, for link previews on WhatsApp and social media.
  siteUrl: null as string | null, // for example 'https://www.example.com'
};
