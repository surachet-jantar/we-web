'use strict';
// ---------- language: English text is the key, TH holds the Thai. Missing keys fall back to English. ----------
const TH={
// main menu, lobby, join, options, pause (static page text)
'Survive the night shift. Together.':'เอาตัวรอดกะดึก ไปด้วยกัน',
'PLAY SOLO':'เล่นคนเดียว','you + 3 bot survivors':'คุณ + ผู้รอดชีวิตบอท 3 คน',
'CO-OP: CREATE LOBBY':'เล่นกับเพื่อน: สร้างห้อง','get a 6-digit code to share':'รับรหัส 6 หลักไว้ส่งให้เพื่อน',
'CO-OP: JOIN WITH CODE':'เล่นกับเพื่อน: เข้าห้องด้วยรหัส',"enter your friend's 6 digits":'ใส่รหัส 6 หลักของเพื่อน',
'HOW TO PLAY':'วิธีเล่น','⛶ FULLSCREEN':'⛶ เต็มจอ','OPTIONS':'ตั้งค่า',
'FNAF atmosphere · Left 4 Dead gameplay · Doom-style sprites':'บรรยากาศ FNAF · เกมเพลย์ Left 4 Dead · ภาพสไตล์ Doom',
'CAMPAIGN':'แคมเปญ','Difficulty':'ความยาก',
'Lobby code — share this with up to 3 friends':'รหัสห้อง — ส่งให้เพื่อนได้สูงสุด 3 คน',
'COPY CODE':'คัดลอกรหัส','COPIED ✓':'คัดลอกแล้ว ✓','Survivors':'ผู้รอดชีวิต','Your name':'ชื่อของคุณ','Chat':'แชท',
'Type a message, Enter to send':'พิมพ์ข้อความ แล้วกด Enter เพื่อส่ง',
'Message to the team — Enter to send, Esc to cancel':'ข้อความถึงทีม — Enter ส่ง, Esc ยกเลิก',
'◀ BACK':'◀ กลับ','START GAME ▶':'เริ่มเกม ▶','JOIN A LOBBY':'เข้าร่วมห้อง',
"Ask the host for their 6-digit code.":'ขอรหัส 6 หลักจากเจ้าของห้อง','JOIN ▶':'เข้าร่วม ▶',
'Graphics':'กราฟิก','HD (sharp, native resolution)':'HD (คมชัด ตามความละเอียดจอ)','Retro (480×300 pixels)':'เรโทร (480×300 พิกเซล)',
'Field of view':'มุมมองภาพ','Brightness':'ความสว่าง','Mouse sensitivity':'ความไวเมาส์','Volume':'ระดับเสียง','Music':'เพลง',
'Jumpscares':'จัมป์สแกร์','Show FPS':'แสดง FPS','Language':'ภาษา',
'PAUSED':'หยุดชั่วคราว','RESUME':'เล่นต่อ','LEAVE TO MAIN MENU':'ออกไปเมนูหลัก',
// touch buttons
'CHAT':'แชท','MAP':'แผนที่','CAM':'กล้อง','LIGHT':'ไฟฉาย','THROW':'ขว้าง','MED':'ยา','HOLD':'กดค้าง','PILLS':'ยาเม็ด',
'FIRE':'ยิง','JUMP':'โดด','RELOAD':'บรรจุ','USE':'ใช้','SHOVE':'ผลัก','SWAP':'สลับ','GUN':'ปืน',
'Rotate your phone to landscape':'หมุนโทรศัพท์เป็นแนวนอน',
// lobby (generated text)
'CHOOSE YOUR CAMPAIGN':'เลือกแคมเปญ','LOBBY — WAITING FOR HOST':'ห้อง — รอเจ้าของห้อง','CO-OP LOBBY':'ห้องเล่นกับเพื่อน',
'Creating lobby…':'กำลังสร้างห้อง…','Lobby ready. Waiting for friends…':'ห้องพร้อมแล้ว รอเพื่อน…',
'Threat':'ระดับอันตราย','Night length {0} min':'คืนยาว {0} นาที','{0}×{1} tiles':'{0}×{1} ช่อง','Rooms':'ห้องต่าง ๆ',
'Goal: survive until 6 AM, then reach the EXIT room together.':'เป้าหมาย: รอดจนถึง 6 โมงเช้า แล้วไปห้อง EXIT ด้วยกัน',
'{0} slot(s) left — friends enter this same code. Empty slots become bots.':'เหลือ {0} ที่ — เพื่อนทุกคนใช้รหัสเดียวกันนี้ ที่ว่างจะเป็นบอท',
'Lobby full — all 4 survivors are players.':'ห้องเต็ม — ผู้รอดชีวิตทั้ง 4 คนเป็นผู้เล่น',
'YOU (HOST)':'คุณ (เจ้าของห้อง)','YOU':'คุณ','PLAYER':'ผู้เล่น','BOT':'บอท','HOST':'เจ้าของห้อง',
'The host picks the map and starts the game.':'เจ้าของห้องเป็นคนเลือกแผนที่และเริ่มเกม',
'EASY':'ง่าย','NORMAL':'ปกติ','HARD':'ยาก',
// join + network
'The code is 6 digits.':'รหัสต้องมี 6 หลัก','Disconnected.':'การเชื่อมต่อหลุด',
'Network error ({0}). Check your connection.':'เครือข่ายผิดพลาด ({0}) ตรวจสอบอินเทอร์เน็ตของคุณ',
'The game already started.':'เกมเริ่มไปแล้ว','The lobby is full.':'ห้องเต็มแล้ว',
'Could not connect. Check the code — if it is right, your networks may block direct connections (try the same Wi-Fi).':'เชื่อมต่อไม่ได้ ตรวจรหัสอีกครั้ง — ถ้ารหัสถูก เครือข่ายอาจบล็อกการเชื่อมต่อโดยตรง (ลองใช้ Wi-Fi เดียวกัน)',
'Connecting…':'กำลังเชื่อมต่อ…',
'Direct link failed — trying the relay…':'ต่อตรงไม่ได้ — กำลังลองผ่านตัวกลาง…','Connected through the relay! Waiting for the host to start…':'เชื่อมต่อผ่านตัวกลางแล้ว! รอเจ้าของห้องเริ่มเกม…',
'No lobby answered. Check the code and your internet connection.':'ไม่มีห้องตอบกลับ ตรวจรหัสและอินเทอร์เน็ตของคุณ',
"Friends on another network may go through a free public relay. Don't put private info in chat.":'เพื่อนที่อยู่คนละเน็ตอาจเชื่อมผ่านตัวกลางสาธารณะฟรี อย่าพิมพ์ข้อมูลส่วนตัวในแชท',
"Free, no login. If a direct link fails, the game uses a free public relay (slower). Don't put private info in chat.":'ฟรี ไม่ต้องล็อกอิน ถ้าต่อตรงไม่ได้ เกมจะใช้ตัวกลางสาธารณะฟรี (ช้ากว่า) อย่าพิมพ์ข้อมูลส่วนตัวในแชท','Connected! Waiting for the host to start…':'เชื่อมต่อแล้ว! รอเจ้าของห้องเริ่มเกม…',
'The host closed the lobby.':'เจ้าของห้องปิดห้องแล้ว','Connection error ({0})':'การเชื่อมต่อผิดพลาด ({0})',
'No lobby with that code.':'ไม่พบห้องที่ใช้รหัสนี้','Network error ({0})':'เครือข่ายผิดพลาด ({0})',
'The game is paused.':'เกมหยุดอยู่','Multiplayer keeps running while you are in this menu.':'โหมดหลายคน: เกมยังเดินต่อขณะอยู่ในเมนูนี้','CLICK TO PLAY':'กดเพื่อเล่น',
// campaigns + rooms (campaign names stay as proper names)
'CAMPAIGN 1':'แคมเปญ 1','CAMPAIGN 2':'แคมเปญ 2','CAMPAIGN 3':'แคมเปญ 3','CAMPAIGN 4':'แคมเปญ 4',
'The original night shift. Cross the dining hall and the show stage to reach the EXIT behind the curtains.':'กะดึกต้นตำรับ ข้ามห้องอาหารและเวทีการแสดง ไปยังทางออกหลังผ้าม่าน',
'A sprawling supply depot. Crates, freezers and narrow aisles. The exit is on the far side of the building.':'โกดังเก็บของกว้างใหญ่ เต็มไปด้วยลัง ห้องแช่แข็ง และทางเดินแคบ ทางออกอยู่อีกฝั่งของตึก',
'Flashing cabinets and party halls. Loud, colourful and full of places for animatronics to hide.':'ตู้เกมกะพริบและห้องปาร์ตี้ เสียงดัง สีสันจัด และมีที่ให้หุ่นซ่อนตัวมากมาย',
'Dark, wet tunnels under the restaurant. Short sight lines and no mercy. Bring your flashlight.':'อุโมงค์มืดชื้นใต้ร้านอาหาร มองได้ไม่ไกลและไม่มีความปรานี อย่าลืมไฟฉาย',
'Kitchen':'ห้องครัว','Restrooms':'ห้องน้ำ','Show Stage':'เวทีการแสดง','Dining Hall':'ห้องอาหาร','Party Room':'ห้องปาร์ตี้',
'SAFE ROOM':'ห้องปลอดภัย','Security Office':'ห้องรักษาความปลอดภัย','Pirate Cove':'อ่าวโจรสลัด','Backstage':'หลังเวที',
'Arcade':'ห้องเกม','Storage':'ห้องเก็บของ','Office':'สำนักงาน','Sewer':'ท่อระบายน้ำ','Hall':'โถง','Freezer':'ห้องแช่แข็ง','Corridor':'ทางเดิน',
// weapons
'PISTOL':'ปืนสั้น','SHOTGUN':'ลูกซอง','RIFLE':'ไรเฟิล','SNIPER':'สไนเปอร์','FIRE AXE':'ขวานดับเพลิง','AXE':'ขวาน',
'Infinite ammo. Reliable backup.':'กระสุนไม่จำกัด อาวุธสำรองที่พึ่งได้','Fast fire, good against hordes.':'ยิงรัว เหมาะกับฝูง',
'8 pellets. Devastating up close.':'ยิงทีละ 8 เม็ด แรงมากในระยะประชิด','Accurate automatic. All-rounder.':'อัตโนมัติและแม่นยำ ใช้ได้ทุกสถานการณ์',
'One-shots most things. Aim for the head.':'นัดเดียวจอดเกือบทุกตัว เล็งหัว','Swing in a wide arc. No ammo needed.':'ฟันเป็นวงกว้าง ไม่ต้องใช้กระสุน',
'melee':'ระยะประชิด','{0} per mag':'แม็กละ {0} นัด',
// items
'AMMO PILE':'กองกระสุน','MEDKIT':'ชุดปฐมพยาบาล','BATTERY':'แบตเตอรี่','PIPE BOMB':'ระเบิดท่อ','WEAPON':'อาวุธ','MOLOTOV':'ระเบิดขวด',
'Refills reserve ammo for your primary weapon.':'เติมกระสุนสำรองของอาวุธหลัก','Hold H for 4 seconds to restore most of your health.':'กดปุ่มรักษาค้าง 4 วินาที ฟื้นพลังชีวิตเกือบเต็ม',
'Restores 25% of the restaurant power.':'เติมไฟของร้าน 25%','Press G to throw. Lures the horde, explodes after 5 seconds.':'ขว้างด้วยปุ่มขว้าง ล่อฝูงเข้ามา แล้วระเบิดใน 5 วินาที',
'Press E to swap it with your primary weapon.':'กดปุ่มใช้เพื่อสลับกับอาวุธหลัก','Press G to throw. Burns everything in the fire for 6 seconds.':'ขว้างด้วยปุ่มขว้าง ไฟเผาทุกอย่าง 6 วินาที',
'Press V to instantly restore 40 health.':'กดปุ่มกินยา ฟื้นพลังชีวิต 40 ทันที',
// enemies
'Common infected':'ตัวธรรมดา','Hunter':'นักล่า','Boomer':'ตัวระเบิด','Tank':'ตัวถึก',
'Swarms in hordes. Weak alone, deadly in numbers. Shove (RMB) to push them back.':'มาเป็นฝูง ตัวเดียวอ่อน แต่รวมกันอันตรายมาก ผลัก (คลิกขวา) ให้ถอยได้',
'Fast. Pounces and pins you down. Shoot or shove it off, or a teammate must save you.':'เร็ว กระโจนใส่แล้วกดคุณไว้ ต้องยิงหรือผลักออก หรือให้เพื่อนช่วย',
'Slow. Explodes into bile when killed and calls a horde. Kill it from far away.':'ช้า อ้วกใส่เมื่อเข้าใกล้ และระเบิดเมื่อตาย ทั้งสองอย่างเรียกฝูง ให้ฆ่าจากระยะไกล',
'Huge and nearly unstoppable. Smashes doors. Kite it, use fire and focus-fire.':'ตัวใหญ่ แทบหยุดไม่ได้ พังประตู วิ่งล่อ ใช้ไฟ และรุมยิง',
// guide
'Move forward':'เดินหน้า','Strafe left / back / strafe right':'ก้าวซ้าย / ถอยหลัง / ก้าวขวา','Mouse':'เมาส์','Look around (click the game first)':'หันมอง (คลิกที่เกมก่อน)',
'Left click':'คลิกซ้าย','Fire / swing':'ยิง / ฟัน','Right click':'คลิกขวา','Shove — pushes enemies back, frees you from Foxy':'ผลัก — ดันศัตรูถอย และสลัด Foxy ออก',
'Space':'Space','Jump':'กระโดด','Reload':'บรรจุกระสุน','3 or wheel':'3 หรือลูกกลิ้ง','Pistol / primary weapon / fire axe':'ปืนสั้น / อาวุธหลัก / ขวาน',
'Open or close a door · take a weapon · HOLD to revive a downed friend':'เปิดปิดประตู · หยิบอาวุธ · กดค้างเพื่อช่วยเพื่อนที่ล้ม',
'Flashlight (uses power)':'ไฟฉาย (ใช้ไฟของร้าน)','Throw pipe bomb or molotov':'ขว้างระเบิดท่อหรือระเบิดขวด','H (hold)':'H (กดค้าง)','Use medkit — 4 seconds':'ใช้ชุดปฐมพยาบาล — 4 วินาที',
'Eat pills (+40 health)':'กินยาเม็ด (+40 พลังชีวิต)','Security cameras — see every animatronic (uses power)':'กล้องวงจรปิด — เห็นหุ่นทุกตัว (ใช้ไฟ)',
'Map of explored areas':'แผนที่บริเวณที่สำรวจแล้ว','Tab (hold)':'Tab (กดค้าง)','Scoreboard':'ตารางคะแนน','Chat with your team (type /name Bob to rename)':'แชทกับทีม (พิมพ์ /name ชื่อใหม่ เพื่อเปลี่ยนชื่อ)',
'Cycle FPS cap':'เปลี่ยนเพดาน FPS','Pause menu':'เมนูหยุดเกม',
'GOAL':'เป้าหมาย','POWER':'ไฟฟ้า','TEAMWORK':'ทีมเวิร์ก','CONTROLS':'การควบคุม','WEAPONS':'อาวุธ','ITEMS':'ไอเทม','THE ANIMATRONICS':'หุ่นแอนิมาทรอนิก','TIPS':'เคล็ดลับ',
'Survive from <b>12 AM to 6 AM</b>. At 6 AM the green <b>EXIT</b> door unlocks. Every living survivor must reach the safe room. Watch the objective at the top of the screen.':'เอาตัวรอดตั้งแต่ <b>เที่ยงคืนถึง 6 โมงเช้า</b> พอ 6 โมง ประตู <b>EXIT</b> สีเขียวจะปลดล็อก ผู้รอดชีวิตทุกคนต้องไปถึงห้องปลอดภัย ดูเป้าหมายได้ที่ด้านบนของจอ',
'The restaurant has limited power. Flashlight, cameras and doors drain it. Pick up <b>batteries</b>. At 0% the lights die, every door pops open and the animatronics run faster.':'ร้านมีไฟจำกัด ไฟฉาย กล้อง และประตูกินไฟ ให้เก็บ <b>แบตเตอรี่</b> ถ้าไฟเหลือ 0% ไฟจะดับ ประตูเปิดทุกบาน และหุ่นจะวิ่งเร็วขึ้น',
'When your health hits 0 you are <b>down</b>: you bleed out, can only use the pistol, and a teammate must <b>hold E</b> next to you for 3 seconds. Bots will rescue you too. Foxy can <b>pin</b> you — shoot it or shove it off.':'เมื่อพลังชีวิตเหลือ 0 คุณจะ <b>ล้ม</b>: เลือดจะไหลหมดลงเรื่อย ๆ ใช้ได้แค่ปืนสั้น และเพื่อนต้อง <b>กดปุ่มใช้ค้าง</b> ข้างคุณ 3 วินาที บอทก็ช่วยคุณได้ Foxy <b>กดตัวคุณ</b> ได้ — ยิงหรือผลักมันออก',
'Headshots do double damage. Close doors to slow a horde. Throw a pipe bomb to pull enemies away. Stay near your team — a lone survivor goes down fast. Use the minimap (top-right) and the room name under it.':'ยิงหัวแรงสองเท่า ปิดประตูเพื่อถ่วงฝูง ขว้างระเบิดท่อเพื่อล่อศัตรูออกไป อยู่ใกล้ทีมไว้ — คนที่แยกตัวจะล้มเร็ว ดูมินิแมป (มุมขวาบน) และชื่อห้องใต้แผนที่',
// HUD: inventory + tooltips
'PIST':'ปืนสั้น','PIPE':'ระเบิด','MOLO':'ไฟขวด','KIT':'ยา','PILL':'ยาเม็ด',
'Take {0}':'หยิบ {0}','(swaps {0})':'(สลับกับ {0})','{0} — walk over it to pick up':'{0} — เดินทับเพื่อเก็บ',
'Open door':'เปิดประตู','Close door':'ปิดประตู',
'Costs a little power. Closed doors slow the horde — Freddy smashes them.':'ใช้ไฟเล็กน้อย ประตูที่ปิดช่วยถ่วงฝูง — แต่ Freddy พังได้',
'Closed doors block hordes for a while. Costs a little power.':'ประตูที่ปิดกันฝูงได้ชั่วคราว ใช้ไฟเล็กน้อย',
'EXIT — locked until 6 AM':'ทางออก — ล็อกจนถึง 6 โมงเช้า','Survive the night, then bring every survivor inside.':'รอดให้ครบคืน แล้วพาทุกคนเข้าไป',
'EXIT — open!':'ทางออก — เปิดแล้ว!','Get everyone into the safe room.':'พาทุกคนเข้าห้องปลอดภัย',
// HUD: status
'SECURITY CAM — DRAINING POWER':'กล้องวงจรปิด — กำลังกินไฟ','MAP (M to close)  —  green = exit':'แผนที่ (M เพื่อปิด) — สีเขียว = ทางออก',
'GET TO THE EXIT! {0}m':'ไปที่ทางออก! {0} ม.','SURVIVE {0} TO 6 AM':'อีก {0} ถึง 6 โมงเช้า','POWER {0}%':'ไฟ {0}%','OUT':'ดับ',
'DEAD':'ตาย','DOWN':'ล้ม','HP {0}':'พลัง {0}','MELEE':'ประชิด','[BOT]':'[บอท]',
'YOU ARE DOWN — wait for rescue ({0}s)':'คุณล้มแล้ว — รอเพื่อนช่วย ({0} วิ)','PINNED! shoot Foxy, or a teammate must save you':'โดนกดไว้! ยิง Foxy หรือรอเพื่อนช่วย',
'HOLD {0} TO REVIVE {1}':'กด {0} ค้างเพื่อช่วย {1}','HEALING… keep holding':'กำลังรักษา… กดค้างไว้',
'Left thumb: move · drag right side: look · FIRE button':'นิ้วซ้าย: เดิน · ลากฝั่งขวา: หันมอง · ปุ่มยิง',
'USE: doors / take items / revive · RELOAD · JUMP · SHOVE':'ใช้: ประตู / หยิบของ / ช่วยเพื่อน · บรรจุ · โดด · ผลัก',
'Left buttons: light, throw, medkit, pills · top: map, cam, chat':'ปุ่มซ้าย: ไฟฉาย ขว้าง ยา ยาเม็ด · บน: แผนที่ กล้อง แชท',
'WASD move · mouse look · LMB fire · R reload':'WASD เดิน · เมาส์หันมอง · คลิกซ้ายยิง · R บรรจุ',
'RMB shove · Space jump · F flashlight · E use / revive':'คลิกขวาผลัก · Space โดด · F ไฟฉาย · E ใช้ / ช่วยเพื่อน',
'G throw · H medkit · V pills · C cameras · M map · Tab scores':'G ขว้าง · H รักษา · V ยาเม็ด · C กล้อง · M แผนที่ · Tab คะแนน',
'YOU DIED — spectating {0}':'คุณตายแล้ว — กำลังดู {0}','YOU SURVIVED THE NIGHT':'คุณรอดผ่านคืนนี้!','GAME OVER':'จบเกม','DISCONNECTED':'การเชื่อมต่อหลุด',
'Esc = menu':'Esc = เมนู','Enter = restart · Esc = menu':'Enter = เริ่มใหม่ · Esc = เมนู',
'SURVIVOR':'ผู้รอดชีวิต','KILLS':'ฆ่า','STATUS':'สถานะ','(you)':'(คุณ)','dead':'ตาย','down':'ล้ม','{0} hp':'พลัง {0}',
// messages
'FREDDY IS HERE!':'FREDDY มาแล้ว!','FOXY (HUNTER) NEARBY!':'FOXY (นักล่า) อยู่ใกล้!','CHICA (BOOMER) NEARBY!':'CHICA (ตัวระเบิด) อยู่ใกล้!',
'HORDE INCOMING!':'ฝูงกำลังมา!','YOU ARE DOWN!':'คุณล้มแล้ว!','P{0} IS DOWN!':'P{0} ล้มแล้ว!','YOU WERE REVIVED':'คุณได้รับการช่วยแล้ว','P{0} REVIVED':'P{0} ได้รับการช่วยแล้ว','P{0} DIED':'P{0} ตายแล้ว',
'BILE! A HORDE IS COMING!':'โดนอ้วก! ฝูงกำลังมา!','POWER OUT!':'ไฟดับ!','EXIT OPEN — REACH THE SAFE ROOM!':'ทางออกเปิดแล้ว — ไปห้องปลอดภัย!'
};
if(!SET.lang)SET.lang=/^th/i.test(navigator.language||'')?'th':'en';   // first visit: follow the browser language
function tr(s,...a){let t=SET.lang=='th'&&TH[s]||s;a.forEach((v,i)=>t=t.replace('{'+i+'}',()=>v));return t}
const trRoom=n=>{const m=/^(.*?)( [A-Z])?$/.exec(n);return tr(m[1])+(m[2]||'')};
const clock=h=>SET.lang=='th'?(h==0?'เที่ยงคืน':h==6?'6 โมงเช้า':'ตี '+h):(h||12)+' AM';
// static page text: remember the English once, then rewrite it on every language change
const I18N=[];
for(const id of ['ui','tc','chat']){
  const w=document.createTreeWalker(document.getElementById(id),4);   // 4 = text nodes
  for(let n=w.nextNode();n;n=w.nextNode())if(n.nodeValue.trim()&&!n.parentElement.closest('h1'))I18N.push([n,n.nodeValue]);   // the logo stays English
}
const I18N_PH=[...document.querySelectorAll('[placeholder]')].map(e=>[e,e.placeholder]);
function applyLang(){
  document.documentElement.lang=SET.lang;document.body.classList.toggle('th',SET.lang=='th');
  for(const [n,en] of I18N)n.nodeValue=en.replace(en.trim(),()=>tr(en.trim()));
  for(const [e,en] of I18N_PH)e.placeholder=tr(en);
}
