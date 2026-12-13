// Everything a non-developer may need to change lives in this file:
// contact details, wall types, photos, questions and the example floor plans.

export const CONTACT = {
  email: 'jackflexwall@gmail.com',
  phoneMain: { display: '929-453-3777', tel: '+19294533777', note: 'Main line · English' },
  phoneChinese: { display: '718-496-8283', tel: '+17184968283', note: '中文' },
  whatsapp: { display: '917-977-1359', number: '19179771359', note: 'WhatsApp · English' },
  // Fill in your WeChat ID. For a QR code, put the image in public/img/ and write e.g. './img/wechat-qr.webp'.
  wechat: { id: '', qr: './img/wechat-qr.webp' },
  // Google Apps Script web app URL that saves quotes to the Google Sheet and emails you. Empty = customers send it themselves.
  formEndpoint: '', // pending: https://script.google.com/macros/s/AKfycbwT0VyAUls_PEko7dMuecwGl7B-hD-1sLrr7dFIzJY7cGWrEEH6CZ8Dt3sYRKtjR86y/exec
  hours: 'Mon–Sun, 9am–8pm',
  instagram: { handle: '@nycflexwall', url: 'https://www.instagram.com/nycflexwall/' },
  area: 'All 5 NYC boroughs and Jersey City',
};

export const TRUST = [
  '700+ walls built since 2016',
  'Built in about 2–3 hours',
  'We reply within 24 hours',
  'COI available for your building',
  CONTACT.area,
];

export const WALL_TYPES = [
  {
    id: 'shelf',
    name: 'Bookshelf wall',
    tag: 'Most popular',
    summary: 'The wall is made of shelving, so the new room comes with its own storage.',
    points: ['All shelves, or half shelves and half closet', 'Door opens left or right, your choice', 'Optional panel that closes the gap to the ceiling'],
    image: { src: './img/bookshelf-wall.webp', alt: 'White bookshelf wall with a closet section, open shelves and a door' },
  },
  {
    id: 'plain',
    name: 'Plain wall',
    tag: 'Clean look',
    summary: 'Smooth white panels that look like a regular wall from both sides.',
    points: ['Smooth panels on both sides', 'Swing door or sliding door', 'Optional panel that closes the gap to the ceiling'],
    image: null, // no approved photo yet: a drawing is shown instead
  },
];

export const PEOPLE = [
  { title: 'Roommates and students', text: 'Turn a one-bedroom into two private rooms and split the rent. Many of our customers are students at NYU, Parsons, Columbia and Fordham.' },
  { title: 'Working from home', text: 'Carve a quiet office out of the living room and keep the bedroom for sleeping.' },
  { title: 'Growing families', text: "A nursery, or a room of their own for a child who's outgrown sharing. No boxes to pack." },
];

export const STEPS = [
  { title: 'Send your floor plan', text: 'Upload it in the quote form, or send it on WeChat or WhatsApp. Mark where you want the wall.' },
  { title: 'Get your price', text: 'We confirm the wall type, door position and size, then send a price.' },
  { title: 'We build it', text: 'Our crew installs the wall in about 2–3 hours, depending on your layout.' },
  { title: 'We take it down', text: 'Moving out? We remove the wall and fix any damage, so you can move out with peace of mind.' },
];

// Only approved photos. Categories: shelf | plain | door
export const PHOTOS = [
  { src: './img/job-5.webp', cat: 'shelf', alt: 'Door between a narrow shelf and a wide bookshelf' },
  { src: './img/job-1.webp', cat: 'shelf', alt: 'Bookshelf wall with a panel up to the ceiling' },
  { src: './img/bookshelf-wall.webp', cat: 'shelf', alt: 'Bookshelf wall with a closet and door' },
];

// Real customer reviews only. Ask the customer first, and use first name + last initial.
// The reviews section stays hidden until this list has at least one review.
// Example:
// { quote: 'Built in under 3 hours, looks like it was always there.', original: '', // original = their words in Chinese, if translated
//   name: 'Amy C.', area: 'Long Island City', wall: 'Bookshelf wall', stars: 5, source: 'Google' },
export const REVIEWS = [];

// Link where customers can leave a review (e.g. your Google review link). Empty = no button.
export const REVIEW_LINK = '';

export const FAQ = [
  ['How long does it take to build?', 'Most walls take about 2 to 3 hours. It depends on the size of the wall and your floor plan.'],
  ['Will it damage my apartment?', 'The wall is freestanding. Nothing is screwed or nailed into your walls, floor or ceiling.'],
  ['Will my furniture fit through the door?', 'Yes. We install a standard US interior door, so beds, desks and dressers move in as usual. A door knob and keys are included.'],
  ['What happens when I move out?', 'We come back and remove the wall. If anything was damaged, we fix it, so you can hand the apartment back with peace of mind.'],
  ['How much does it cost?', "Every wall is made to measure, so we quote each one. Bookshelf walls and plain walls cost the same. Send your floor plan and we'll reply with a price within 24 hours."],
  ['Is removal included?', 'Removal is a separate service. It costs less when you add it at the same time as your wall.'],
  ['How do I pay?', 'A deposit by Zelle or Venmo books your date. The rest is paid in cash on install day. Some banks limit daily cash withdrawals, so we suggest taking the cash out a few days before.'],
  ['How far ahead should I book?', 'At least 1 week ahead. We recommend 2 weeks, especially at the start and end of the semester.'],
  ['My building asks for insurance. Can you help?', 'Yes. We can provide a certificate of insurance (COI) if your building requires one.'],
  ['Can I talk to someone in Chinese?', `Yes. Call our Chinese line at ${CONTACT.phoneChinese.display}, or message us on WeChat.`],
];

// Example floor plans for the hero, redrawn from real customer requests.
export const PLANS = {
  close: {
    label: 'Close the opening',
    tf: 'translate(130,10)',
    walls: 'M20 20H280V360H170V390H20Z M20 175H170 M170 20V130 M170 165V178 M170 235V360 M170 110H180 M210 110H280 M230 110V170H280',
    wins: 'M20 45V150M20 215V365', cut: 'M280 195V230',
    thin: 'M170 165H135M135 165A35 35 0 0 1 170 130 M180 110V140M180 140A30 30 0 0 0 210 110 M280 230H245M245 230A35 35 0 0 1 280 195',
    labels: [[95, 100, 'BEDROOM'], [225, 70, 'BATH'], [255, 145, 'CL'], [208, 215, 'FOYER'], [225, 305, 'KITCHEN'], [95, 275, 'LIVING ROOM']],
    room: [20, 178, 150, 212], flex: ['M170 181V190', 'M170 225V232'], door: 'M170 225H135M135 225A35 35 0 0 1 170 190', at: [95, 297],
    caption: ['Living room becomes a bedroom', 'wall and door across a 4\'-10" opening'],
  },
  split: {
    label: 'Split the living room',
    tf: 'translate(20,10)',
    walls: 'M200 20H480V130H500V380H20V130H200Z M20 190H180 M180 190V200 M180 240V380 M340 190H500 M340 190V200 M340 240V380 M120 130V190 M400 130V190 M330 20V110 M350 130H480',
    wins: 'M40 380H160M200 380H320M360 380H480', cut: 'M245 20H280',
    thin: 'M180 240H140M140 240A40 40 0 0 1 180 200 M340 240H380M380 240A40 40 0 0 0 340 200 M245 20V55M245 55A35 35 0 0 0 280 20',
    labels: [[100, 295, 'BEDROOM'], [420, 295, 'BEDROOM'], [260, 200, 'LIVING ROOM'], [410, 85, 'KITCHEN'], [265, 95, 'FOYER'], [70, 165, 'BATH'], [450, 165, 'BATH']],
    room: [180, 245, 160, 135], flex: ['M183 245H240', 'M280 245H337'], door: 'M280 245V285M280 285A40 40 0 0 1 240 245', at: [260, 340],
    caption: ['A third bedroom', 'wall and door across a 12\'-8" living room'],
  },
  end: {
    label: 'Wall off one end',
    tf: 'translate(20,10)',
    walls: 'M20 20H500V200H230V390H20Z M150 20V160 M150 160H200 M230 160H290 M320 160H430 M460 160H500 M260 20V160 M400 20V160 M150 230V290H230 M100 300V350',
    wins: 'M40 20H130M170 20H240M290 20H370M420 20H480', cut: 'M40 390H75',
    thin: 'M40 390V355M40 355A35 35 0 0 1 75 390',
    labels: [[205, 95, 'DEN'], [330, 95, 'BEDROOM'], [450, 95, 'BEDROOM'], [190, 255, 'BATH'], [165, 350, 'KITCHEN'], [85, 250, 'LIVING ROOM']],
    room: [20, 20, 130, 140], flex: ['M23 160H90', 'M125 160H147'], door: 'M125 160V125M125 125A35 35 0 0 0 90 160', at: [85, 100],
    caption: ['An extra room by the windows', 'wall and door from the outside wall to the den'],
  },
};
