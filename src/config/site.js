// Every business fact on the site comes from here.
// Empty string = [NEEDS INPUT]: the UI shows a "coming soon" state, never an invented value.
export const SITE = {
  name: 'Quanta Computers',
  tagline: "Build What's Next.",
  metaLine: 'Hardware engineered around what you do.',
  locality: 'Rahatani, Pimpri-Chinchwad, Pune',

  address: '',   // [NEEDS INPUT] exact shop address
  mapQuery: 'Rahatani, Pimpri-Chinchwad, Pune', // replace with the address or Google Business name
  phone: '',     // [NEEDS INPUT]
  email: '',     // [NEEDS INPUT]
  hours: '',     // [NEEDS INPUT]

  whatsapp: '',  // [NEEDS INPUT] digits only, with country code
  whatsappMessage: 'Hi Quanta, I would like to talk about a PC build.',
  instagram: '', // [NEEDS INPUT] full URL
  facebook: '',  // [NEEDS INPUT] full URL

  // Google Apps Script web app URL (see apps-script/README.md). Empty = demo mode.
  apiUrl: '',
  quote: { validDays: 7, negotiableLabel: 'Negotiable' },

  copyrightYear: 2026,
};
