// ============================================================
//  EDIT YOUR PHOTOS & AUDIO HERE
//  - Place images in assets/images/ and reference them, e.g.
//      src: 'assets/images/first-date.jpg'
//  - Or paste a direct image URL.
//  - Leave src: '' to show a dreamy placeholder frame.
//  - Write your own captions (PRD: captions are personal,
//    never invented).
//  - audioUrl: path to your soundtrack, e.g.
//      'assets/audio/birthday.mp3'  (leave '' to disable audio)
// ============================================================
window.PHOTOS = [
  { src: '../assets/images/Start.jpg', caption: 'It was just a week, but it had hope.' },
  { src: '../assets/images/Weight.jpg', caption: 'You think yourself like a real heavy, but you weren\'t that much.' },
  { src: '../assets/images/Fav.jpg', caption: 'One of the best and my most favorite day. I think it\'s your fav too.' },
  { src: '../assets/images/Didit.webp', caption: 'We did it, finished one season of our life together.' },
  { src: '../assets/images/Selfie.jpg', caption: 'Cute selfie, look at you how gorgeous you are.' },
  { src: '../assets/images/Hottie.jpg', caption: 'Too hot, you made me fall for you again.' },
];

window.CONFIG = {
  palette: { deepViolet: 0x1a0b2e, midnightPurple: 0x2d1b4e, softLavender: 0xb8a4d4, dreamPink: 0xff9ecd, roseGold: 0xe8b4bc, pearlWhite: 0xf5efff, warmGold: 0xffd89c },
  butterfly: { flapSpeed: 8.0, flapAmplitude: 0.9, bobSpeed: 1.2, bobAmplitude: 0.08, swaySpeed: 0.6, swayAmplitude: 0.15, scale: 0.55 },
  entrance: { butterflyFlightDuration: 4.0, butterflyStart: { x: 0, y: 1.8, z: -12 }, butterflyEnd: { x: 0, y: 1.5, z: 1.5 }, cameraStart: { x: 0, y: 1.5, z: 10 }, cameraEnd: { x: 0, y: 1.5, z: 6 } },
  audioUrl: '../assets/audio/Song.mp3',
};

window.FLOWER_MESSAGES = [
  "Some moments make the world feel a little brighter.",
  "You bring magic to everything you touch.",
  "A little universe, created just for you.",
  "May your day be as beautiful as your heart.",
  "Every petal holds a wish for you.",
  "Bloom exactly as you are.",
  "Happiness looks gorgeous on you.",
];