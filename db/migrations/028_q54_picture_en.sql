-- 028: q54 picture in English mode (found in the group 1 picture check, Fri 11 Dec 2026).
-- The English caption "“3 squares toward the wall”" starts with a number, and the picture code draws anything
-- before the first letter big (src/ui/qpic.ts sceneHTML), so it showed “3 large and split the quote.
-- Starting with a word keeps the whole quote together as the caption. Korean is unchanged.
UPDATE translations SET target = '📋 “Go 3 squares to the wall” > 🤖 > 🧱 Bonk!'
  WHERE lang = 'en' AND source = '📋 “벽 쪽으로 3칸” > 🤖 > 🧱 쿵!';
