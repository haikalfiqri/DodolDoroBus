// Build src/ui/icon-data.ts: the line icons that replace emoji in question pictures and blocks.
// The icon packages are only needed to regenerate the file, so they are not project dependencies:
//   npm i --no-save @iconify-json/tabler @iconify-json/icon-park-outline
//   node scripts/build-icons.mjs
// Sources: Tabler Icons (MIT), IconPark (Apache-2.0); a few are drawn here in the same style.
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const SETS = { tb: require("@iconify-json/tabler/icons.json"), ip: require("@iconify-json/icon-park-outline/icons.json") };

// emoji → icon. A list means "first one that exists". c: = drawn below.
const MAP = {
  "🤖": "tb:robot", "🐱": "tb:cat", "🐶": "tb:dog", "🐧": "c:penguin", "🦁": "c:lion", "🐘": "ip:elephant", "🦒": "c:giraffe",
  "🐒": "ip:monkey", "🦘": "ip:jump", "🦖": "tb:horse-toy", "🧸": "ip:bear", "🐾": "tb:paw", "🐞": "tb:bug",
  "🌿": "tb:plant", "🌳": "tb:tree", "☀️": "tb:sun", "🌙": "tb:moon", "🌧️": "tb:cloud-rain", "☂️": "tb:umbrella", "💧": "tb:droplet", "🔥": "tb:flame",
  "❓": "tb:question-mark", "📱": "tb:device-mobile", "👍": "tb:thumb-up", "🗣️": "tb:speakerphone", "🔊": "tb:volume", "🔇": "tb:volume-off",
  "🏷️": "tb:tag", "😊": "tb:mood-smile", "🙂": "tb:face-id", "😡": "tb:mood-angry", "😝": "tb:mood-tongue-wink", "😣": "tb:mood-sad",
  "🤔": "tb:mood-confused", "🤓": "tb:mood-nerd", "😅": "tb:mood-nervous", "🧒": "tb:mood-kid",
  "🖼️": "tb:photo", "🔐": "tb:lock-password", "🔒": "tb:lock", "🔓": "tb:lock-open", "🔑": "tb:key",
  "👤": "tb:user", "🧑": "tb:user", "🚶": "tb:walk", "🚸": "tb:road-sign", "💃": "ip:jump", "👨‍👩‍👧": "ip:family",
  "👉": "tb:hand-finger-right", "👆": "tb:hand-click", "✋": "tb:hand-stop", "🙋": "tb:hand-finger", "👋": "tb:hand-move", "👏": "ip:clap", "🤏": "tb:hand-grab",
  "👀": "tb:eye", "👂": "tb:ear", "🔍": "tb:search", "💻": "tb:device-laptop", "🖥️": "tb:device-desktop", "⌨️": "tb:keyboard", "🖱️": "tb:mouse",
  "📸": "tb:camera", "💾": "tb:device-floppy", "🗑️": "tb:trash", "🎁": "tb:gift", "🌐": "tb:world", "🏠": "tb:home", "🏫": "tb:school",
  "🏰": "tb:building-castle", "🏪": "tb:building-store", "🚪": "tb:door", "❤️": "tb:heart", "〰️": "tb:wave-sine", "🧱": "tb:wall",
  "🛞": "tb:wheel", "🚨": "tb:urgent", "💡": "tb:bulb", "🖨️": "tb:printer", "🦾": "tb:hand-grab", "🔋": "tb:battery-4", "🪫": "tb:battery-1",
  "⚡": "tb:bolt", "🔌": "tb:plug", "✂️": "tb:scissors", "⚙️": "tb:settings", "📏": "tb:ruler-measure", "📡": "tb:antenna", "📋": "tb:clipboard-list",
  "📦": "tb:package", "🧰": "tb:tools", "🔘": "tb:circle-dot", "✏️": "tb:pencil", "🪚": "tb:tool", "🔧": "tb:tool", "🛠️": "tb:tools",
  "🧢": "ip:hat", "🎮": "tb:device-gamepad-2", "✅": "tb:circle-check", "❎": "tb:square-x", "❌": "tb:x", "🚫": "tb:ban", "⚠️": "tb:alert-triangle",
  "🍜": "tb:bowl-chopsticks", "⏲️": "tb:clock-hour-3", "⏰": "tb:alarm", "⏳": "tb:hourglass", "🚦": "tb:traffic-lights", "📟": "tb:device-tv",
  "🚩": "tb:flag", "🚗": "tb:car", "🅿️": "tb:parking", "🚀": "tb:rocket", "↪️": "tb:corner-up-right", "↩️": "tb:arrow-back-up",
  "➡️": "tb:arrow-right", "⬆️": "tb:arrow-up", "⬇️": "tb:download", "🔁": "tb:repeat", "🔄": "tb:refresh", "🌀": "tb:rotate-clockwise-2",
  "🇰🇷": "tb:alphabet-korean", "🇺🇸": "tb:language", "🔤": "tb:abc", "📰": "tb:news", "📄": "tb:file-text", "📝": "tb:notes", "✍️": "tb:writing",
  "☕": "tb:coffee", "🥤": "tb:cup", "💭": "tb:bubble", "💬": "tb:message-circle", "📣": "tb:speakerphone", "🎤": "tb:microphone", "🎙️": "tb:microphone-2",
  "🎵": "tb:music", "🔦": "tb:sun-high", "✈️": "tb:send", "📤": "tb:upload", "📥": "tb:inbox", "📧": "tb:mail", "📐": "tb:triangle", "🔻": "tb:triangle-inverted",
  "🧪": "tb:test-pipe", "👕": "tb:shirt", "👚": "tb:shirt-sport", "👟": "tb:shoe", "🥪": "ip:sandwich", "🍞": "tb:bread", "🍓": "ph:jar",
  "➗": "tb:divide", "➕": "tb:plus", "📺": "tb:device-tv", "🍎": "tb:apple", "🍌": "tb:banana", "🧺": "tb:basket", "🪨": "ip:rock",
  "📍": "tb:map-pin", "📌": "tb:pin", "🎯": "tb:target-arrow", "⏹️": "tb:player-stop", "▶️": "tb:player-play", "♾️": "tb:infinity",
  "🔢": "tb:number-123", "🔟": "tb:number-10", "📶": "tb:wifi", "📚": "tb:books", "🆕": "tb:sparkles", "📊": "tb:chart-bar", "🪜": "tb:stairs",
  "🌡️": "tb:temperature", "🧲": "tb:magnet", "📎": "tb:paperclip", "🥫": "tb:bottle", "🪙": "tb:coin",
  // colour is the content in these (number-pattern puzzles, traffic lights): drawn filled, in colour
  "🟥": "c:sq-red", "🟨": "c:sq-yellow", "🟦": "c:sq-blue", "🟩": "c:sq-green", "⬛": "c:sq-black", "⬜": "c:sq-white",
  "🔴": "c:dot-red", "🟢": "c:dot-green", "🔺": "c:tri-red", "⭐": "c:star",
  "🌑": "c:moon-new", "🌓": "c:moon-first", "🌕": "c:moon-full", "🌗": "c:moon-last",
};
// jam jar: Phosphor is not loaded, so draw it
MAP["🍓"] = "c:jam";

const LINE = b => `<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${b}</g>`;
const ED = `stroke="#14213d" stroke-width="1.6" stroke-linejoin="round"`;
const sq = c => `<rect x="4" y="4" width="16" height="16" rx="3" fill="${c}" ${ED}/>`;
const CUSTOM = {
  penguin: LINE(`<path d="M12 3c-3 0-5 3-5 7v5c0 3.5 2.2 6 5 6s5-2.5 5-6v-5c0-4-2-7-5-7z"/><path d="M9.6 13.5c0-2 1-3.4 2.4-3.4s2.4 1.4 2.4 3.4v1.6c0 2-1 3.5-2.4 3.5s-2.4-1.5-2.4-3.5z"/><path d="M10.6 7.2h.01M13.4 7.2h.01"/><path d="M11.2 8.8l.8.9.8-.9"/><path d="M7 12.5l-2.5 3M17 12.5l2.5 3"/>`),
  lion: LINE(`<path d="M12 2.5c1.6 0 2.4 1.3 3.6 1.6 1.3.3 2.8-.2 3.6.9.8 1-.1 2.5.3 3.8.4 1.2 1.8 2 1.8 3.2s-1.4 2-1.8 3.2c-.4 1.3.5 2.8-.3 3.8-.8 1.1-2.3.6-3.6.9-1.2.3-2 1.6-3.6 1.6s-2.4-1.3-3.6-1.6c-1.3-.3-2.8.2-3.6-.9-.8-1 .1-2.5-.3-3.8C2.5 14 1.1 13.2 1.1 12s1.4-2 1.8-3.2c.4-1.3-.5-2.8.3-3.8.8-1.1 2.3-.6 3.6-.9C8 3.8 8.4 2.5 12 2.5z"/><circle cx="12" cy="12.6" r="5.4"/><path d="M10.2 11.4h.01M13.8 11.4h.01"/><path d="M11 13.6h2l-1 1.1z"/><path d="M12 14.7c-.4.9-1.3 1.1-1.9.7M12 14.7c.4.9 1.3 1.1 1.9.7"/>`),
  giraffe: LINE(`<path d="M9 21v-9.5L5.5 10a1.7 1.7 0 0 1-.6-2.6l1.6-2A3 3 0 0 1 8.8 4.3h2.4A2.8 2.8 0 0 1 14 7.1V21"/><path d="M9.6 4.3 9 2M12.4 4.7 12.8 2.4"/><path d="M8 7.3h.01"/><path d="M11.4 12.5h.01M11.6 16.3h.01M11.2 19.5h.01"/>`),
  jam: LINE(`<path d="M7 8h10v10a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z"/><path d="M6.5 5h11v3h-11z"/><path d="M10 13.5c0-1.2 2-1.2 2 0 0-1.2 2-1.2 2 0 0 1.5-2 2.8-2 2.8s-2-1.3-2-2.8z"/>`),
  "sq-red": sq("#ef4444"), "sq-yellow": sq("#facc15"), "sq-blue": sq("#3b82f6"), "sq-green": sq("#22c55e"), "sq-black": sq("#1f2937"), "sq-white": sq("#ffffff"),
  "dot-red": `<circle cx="12" cy="12" r="8" fill="#ef4444" ${ED}/>`, "dot-green": `<circle cx="12" cy="12" r="8" fill="#22c55e" ${ED}/>`,
  "tri-red": `<path d="M12 4l8.5 15h-17z" fill="#ef4444" ${ED}/>`,
  star: `<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" fill="#facc15" ${ED}/>`,
  "moon-new": `<circle cx="12" cy="12" r="8" fill="#334155" ${ED}/>`,
  "moon-first": `<circle cx="12" cy="12" r="8" fill="#fde68a" ${ED}/><path d="M12 4a8 8 0 0 0 0 16z" fill="#334155"/>`,
  "moon-full": `<circle cx="12" cy="12" r="8" fill="#fde68a" ${ED}/>`,
  "moon-last": `<circle cx="12" cy="12" r="8" fill="#fde68a" ${ED}/><path d="M12 4a8 8 0 0 1 0 16z" fill="#334155"/>`,
};

const out = {}, missing = [];
for (const [emoji, ref] of Object.entries(MAP)) {
  const [set, name] = ref.split(":");
  if (set === "c") {
    if (!CUSTOM[name]) { missing.push(`${emoji} ${ref}`); continue; }
    out[emoji] = { vb: "0 0 24 24", body: CUSTOM[name], color: !CUSTOM[name].startsWith("<g fill=\"none\"") };
    continue;
  }
  const s = SETS[set], i = s?.icons[name];
  if (!i) { missing.push(`${emoji} ${ref}`); continue; }
  out[emoji] = { vb: `0 0 ${i.width || s.width || 24} ${i.height || s.height || 24}`, body: i.body.replace(/\s+/g, " "), color: false };
}
if (missing.length) { console.error("missing icons:\n" + missing.join("\n")); process.exit(1); }

const head = `// Generated by scripts/build-icons.mjs — do not edit by hand.
// Line icons for question pictures: Tabler Icons (MIT, tabler.io/icons), IconPark (Apache-2.0, iconpark.oceanengine.com),
// and a few drawn in the same style. \`color\` icons keep their own colours (the colour is part of the question).
export interface Icon { vb: string; body: string; color: boolean }
export const ICONS: Record<string, Icon> = `;
fs.writeFileSync(new URL("../src/ui/icon-data.ts", import.meta.url), head + JSON.stringify(out, null, 1) + "\n");
console.log(`${Object.keys(out).length} icons → src/ui/icon-data.ts`);
