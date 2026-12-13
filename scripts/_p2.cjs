const fs = require("fs");
const melody = {
  "melody.title": ["Melody at entry and exit", "מנגינה בכניסת ויציאת שבת"],
  "melody.help": ["Plays a melody on the audio devices you choose, at the start and at the end of Shabbat. Any media player works: speakers, TVs, cast devices.", "מנגנת מנגינה במכשירי השמע שתבחרו, בכניסת שבת וביציאתה. אפשר כל נגן מדיה: רמקולים, טלוויזיות, מכשירי Cast."],
  "melody.devices": ["Devices (one or more)", "מכשירים (אחד או יותר)"],
  "melody.volume": ["Volume %", "עוצמה %"],
  "melody.volume_help": ["0 leaves the device's own volume.", "0 משאיר את העוצמה של המכשיר."],
  "melody.entry": ["Play at entry", "לנגן בכניסת שבת"],
  "melody.exit": ["Play at exit", "לנגן ביציאת שבת"],
  "melody.when": ["When", "מתי"],
  "melody.minutes": ["Minutes", "דקות"],
  "melody.file": ["Melody", "מנגינה"],
  "melody.default": ["Default melody", "מנגינת ברירת מחדל"],
  "melody.try": ["Try it", "נסו"],
  "melody.library": ["My melodies", "המנגינות שלי"],
  "melody.upload": ["Upload a melody", "העלאת מנגינה"],
  "melody.upload_help": ["mp3, wav, ogg, m4a, aac or flac, up to 25 MB. Files are saved on the Home Assistant server.", "mp3, wav, ogg, m4a, aac או flac, עד 25MB. הקבצים נשמרים בשרת Home Assistant."],
  "melody.uploaded": ["Uploaded", "הועלה"],
  "melody.deleted": ["Deleted", "נמחק"],
  "melody.playing": ["Playing", "מנגן"],
  "melody.failed": ["Could not play on", "לא ניתן לנגן ב"],
  "melody.confirm_delete": ["Delete {name}?", "למחוק את {name}?"],
  "melody.when_entry_before": ["Before entry", "לפני הכניסה"],
  "melody.when_entry_at": ["At entry", "בכניסה"],
  "melody.when_entry_after": ["After entry", "אחרי הכניסה"],
  "melody.when_exit_before": ["Before exit", "לפני היציאה"],
  "melody.when_exit_at": ["At exit", "ביציאה"],
  "melody.when_exit_after": ["After exit", "אחרי היציאה"],
  "field.cover": ["Open / Closed / %", "פתוח / סגור / אחוז"],
  "cover.open": ["Open (fully)", "פתוח (מלא)"],
  "cover.closed": ["Closed (fully)", "סגור (מלא)"],
  "cover.percent": ["A percentage…", "אחוז מסוים…"],
};
const lines = Object.entries(melody).map(([k, v]) => "  " + JSON.stringify(k) + ": " + JSON.stringify(v) + ",").join("\n");
const marker = "\n};\n\nfor (const [index, lang]";
// next: melody keys were added already, only cover keys missing
{
  const p = "frontend-next/translations/build-translations.mjs"; let s = fs.readFileSync(p, "utf8");
  const cover = Object.entries(melody).filter(([k]) => k.startsWith("field.cover") || k.startsWith("cover.")).map(([k, v]) => "  " + JSON.stringify(k) + ": " + JSON.stringify(v) + ",").join("\n");
  s = s.replace(marker, "\n" + cover + marker); fs.writeFileSync(p, s);
}
{
  const p = "frontend-src/translations/build-translations.mjs"; let s = fs.readFileSync(p, "utf8");
  if (!s.includes(marker)) throw new Error("marker");
  s = s.replace(marker, "\n" + lines + marker); fs.writeFileSync(p, s);
}
// frontend-src: melody component + general tab
let m = fs.readFileSync("frontend-next/src/melody-section.ts", "utf8").replaceAll("shabbatx-", "shabbat-");
fs.writeFileSync("frontend-src/src/melody-section.ts", m);
let p = "frontend-src/src/tab-misc.ts", s = fs.readFileSync(p, "utf8");
s = s.replace('import "./entity-list.ts";', 'import "./entity-list.ts";\nimport "./melody-section.ts";');
s = s.replace("        ></shabbat-entity-list>\n", "        ></shabbat-entity-list>\n        <shabbat-melody-section .api=${this.api} .snapshot=${this.snapshot} .hass=${this.hass}></shabbat-melody-section>\n");
fs.writeFileSync(p, s);
