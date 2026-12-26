// Wybór języka: zmienna środowiskowa BOT_LANG = pl (domyślnie) albo en
import 'dotenv/config';

const lang = (process.env.BOT_LANG || 'pl').trim().toLowerCase();
console.log(`[lang] ${lang === 'en' ? 'English' : 'Polski'}`);

await import(lang === 'en' ? './src-en/app.js' : './src/app.js');
