// Лозунг МорданСофт для подвала и главной. В шаблонах — метка {{slogan}}.
// Утверждены английский и русский; остальные языки показывают английский.
const SLOGAN = { en: 'Get good at it.', ru: 'Чтобы получалось.' };
export const slogan = (code) => SLOGAN[code] ?? SLOGAN.en;
