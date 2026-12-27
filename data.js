// Starting choices: themes, area presets, habits, apps and cities. Nothing here belongs to a real person.
// sea and seaD paint the sea by day and by night, top to bottom.
// A theme's l (light) and d (dark) list: background, background 2, accent, sky, sea, deep sea, then three glow colours.
const SKINS={
  lagoon:{name:'Lagoon',sea:['#e2f7fa','#83dbe5','#33b9d3','#0e90bc'],seaD:['#1d4a63','#14506b','#0d4562','#08304a'],l:['#f0f5f7','#dfeaf0','#0a6fb8','#ffd9bd','#58b3b4','#0f7076','#5ac8c8','#0a84ff','#ffb27a'],d:['#050b10','#0a1620','#3aa0ff','#1a3a4a','#0c4650','#06313a','#0f5f78','#0a58b0','#1f7a6a'],sand:'#ecd9ac',grass:'#dbe8b4',leaf:'#4f9a55',water:['#8fdcd6','#1b7a80']},
  sunset:{name:'Sunset',sea:['#fff1d8','#ffd9b3','#ef958e','#756fbb'],seaD:['#5a3355','#54305c','#3f2a5a','#221c42'],l:['#fff3ec','#ffdcd0','#c2371f','#ffd27a','#f58a6b','#a43d6b','#ff8a5c','#ff4f7b','#ffc24d'],d:['#14070c','#26101a','#ff7a59','#6a2744','#4d1c43','#260e2c','#a3304f','#c2551f','#5a2a86'],sand:'#ffd9a0',grass:'#f3dca0',leaf:'#7f9a45',water:['#ffc0a0','#8a3a62']},
  forest:{name:'Forest',sea:['#edf5dd','#9cdaca','#4db7a0','#167f81'],seaD:['#234a3f','#1a4a42','#113c3b','#0a2a2d'],l:['#f1f5ea','#dbe7cf','#2f7135','#e7efc4','#6fa88a','#2b5f52','#86b86a','#3f8f6a','#d8c25a'],d:['#070d08','#0f1c13','#6fce7c','#1f3a2a','#164034','#0a261f','#1f6a3f','#3a5a1f','#14564f'],sand:'#d9cba0',grass:'#b9d48c',leaf:'#2f7a45',water:['#a8d8bd','#2a6a58']},
  blossom:{name:'Blossom',sea:['#ffebf0','#f3cbdf','#bdafee','#8186d1'],seaD:['#4d3459','#433562','#343163','#1f2149'],l:['#fdf1f6','#f3dfee','#b02a6b','#ffe3ee','#a9b8e0','#5f6fb0','#ff9fc4','#b79bf0','#ffd0b8'],d:['#120810','#21101f','#ff86b8','#4a2347','#343062','#1a1a40','#8a2f66','#4d3aa0','#7a3a4a'],sand:'#f7dfd6',grass:'#f0d5e0',leaf:'#e58fb2',water:['#d5dcf7','#4b4f94']},
  aurora:{name:'Northern lights',sea:['#e6f3fb','#a5dbe4','#6fa9d8','#4a63b4'],seaD:['#293f6f','#294474','#145081','#0b305b'],l:['#eef4fb','#dbe5f4','#3a55c4','#d6f0ea','#7fa6cf','#33508a','#7fe0c0','#7a8cf5','#c49bf0'],d:['#04060f','#0a1024','#6fe3c1','#143a4a','#152a5a','#0a1434','#1f8f78','#4a3ac0','#12628a'],sand:'#e6eef5',grass:'#dcebf0',leaf:'#3f7f7a',water:['#c5dcf2','#2c5a92']},
  desert:{name:'Desert oasis',sea:['#fff0c7','#99e6d5','#2bbbb6','#0b8e9d'],seaD:['#4d4636','#2a4f4c','#14474a','#0a2f36'],l:['#fbf3e4','#f0dfc0','#a24d12','#ffe9b8','#4fb0a5','#1c6b6e','#f0b45a','#e07a3f','#5fc0b0'],d:['#110b05','#20150a','#ffb45c','#4a3218','#1c4a48','#0d2c30','#8a5a1f','#a03f1f','#1f6a66'],sand:'#f0cf94',grass:'#ecd6a0',leaf:'#6f9a3f',water:['#a5e0d2','#2a7a74']}
};
const ICON={
  heart:'M12 20s-7.5-4.6-9-9.3C1.9 7.2 4 4.5 7 4.500c2 0 3.7 1.2 5 3 1.3-1.8 3-3 5-3 3 0 5.1 2.7 4 6.200C19.5 15.4 12 20 12 20z',
  home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  person:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0',
  people:'M16 19v-1a4 4 0 0 0-8 0v1M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M21 19v-1a3 3 0 0 0-2.5-2.900M3 19v-1a3 3 0 0 1 2.5-2.900M17.5 5.500a2.5 2.5 0 0 1 0 5M6.5 5.500a2.5 2.5 0 0 0 0 5',
  moon:'M20 14.500A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.500z',
  sun:'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.400M17.6 17.600L19 19M19 5l-1.4 1.400M6.4 17.600L5 19',
  dome:'M4 21v-9M20 21v-9M4 12c0-5 4-6 8-9 4 3 8 4 8 9M2 21h20M10 21v-4a2 2 0 0 1 4 0v4',
  book:'M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.6 5-2 9-2V4c-4 0-7 .4-9 2zM12 6v14',
  bag:'M4 8h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM9 8V5h6v3M3 13h18',
  wallet:'M4 6h15a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12M16 13h2',
  brush:'M20 4c-5 2-9 6-10.5 9.500l2 2C15 14 18 9 20 4zM8 14.500c-3 0-3 3.5-5 5 3 1 7 0 7-3',
  plane:'M21 3L10 14M21 3l-7 18-4-7-7-4z',
  star:'M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.200L12 17l-5.6 3 1.2-6.200L3 9.500l6.3-.8z',
  tree:'M12 22v-7M12 15a5 5 0 0 1-4.6-7A4.5 4.5 0 0 1 12 2a4.5 4.5 0 0 1 4.6 6A5 5 0 0 1 12 15z',
  car:'M5 11l1.5-4.500A2 2 0 0 1 8.4 5h7.200a2 2 0 0 1 1.9 1.500L19 11M5 11h14a2 2 0 0 1 2 2v4h-2M5 11a2 2 0 0 0-2 2v4h2M9 17h6M5 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  play:'M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM10 8.500v7l6-3.500z',
  cube:'M12 2l9 5v10l-9 5-9-5V7zM12 12l9-5M12 12v10M12 12L3 7',
  shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8 12h8M12 9v6',
  bars:'M4 20V10M10 20V4M16 20v-8M22 20H2'
};
const MARKS={home:'House',garden:'Garden',school:'School',towers:'Towers',market:'Market',gym:'Gym',stage:'Stage',ship:'Ship',camp:'Camp',tree:'Great tree',hill:'Mountains',mill:'Windmill',lot:'Car lot',masjid:'Masjid',chapel:'Chapel'};
// name, role, colour, icon, landmark, ring (0 = close to you), two starter tasks, two requests for an AI agent
const PRESETS={
  family:['Family','The people you come home to','#D6315B','heart','home',0,['Plan one evening together','Call someone you have not spoken to in a while'],["Suggest three simple things we could do together this weekend","Write a kind message to someone I have not called in a while"]],
  health:['Health','Sleep, food and movement','#1F9D55','sun','gym',0,['Book the check-up you keep putting off','Choose three days to move this week'],["Plan three short workouts for this week","Write a grocery list for five easy dinners"]],
  faith:['Faith','What you live by','#B7850B','moon','garden',0,['Set aside ten quiet minutes a day','Pick one thing to study this month'],["Ask me three reflection questions tonight","Plan ten minutes of study a day for a month"]],
  self:['Personal growth','Becoming who you want to be','#5E5CE6','star','hill',0,['Write down one habit to build and one to drop','Choose a book to start'],["Run my weekly review: wins, misses, next step","Turn my goal into a 30 day plan"]],
  school:['School','Classes, homework and exams','#0A72D8','book','school',0,['List every due date for this month','Tidy your notes for one class'],["Make a study plan from my due dates","Quiz me on this week\u0027s topic"]],
  work:['Work','Your job','#6C6F7A','bag','towers',0,['Write this week\'s three outcomes','Block two hours for focused work'],["Turn my notes into this week\u0027s three outcomes","Draft a short status update"]],
  home:['Home','The place you live','#C8621B','home','home',1,['Clear one drawer or shelf','Write the shopping list'],["Build this week\u0027s grocery list","Split a deep clean into 15 minute jobs"]],
  money:['Money','Earning, saving and giving','#0E8F83','wallet','market',1,['Look over last month\'s spending','Set one savings target'],["Make a simple monthly budget with me","List questions to ask before a big purchase"]],
  friends:['Friends','People who lift you up','#A848D0','people','camp',1,['Invite a friend to do something','Reply to messages you left waiting'],["Suggest a low cost plan for four friends","Draft an invite for Saturday"]],
  creative:['Creative','What you make','#D9480F','brush','stage',1,['Spend 30 minutes making something','Save three ideas you like'],["Give me ten ideas to make this week","Give honest feedback on my last draft"]],
  community:['Community','Who you serve','#2B8A3E','tree','tree',1,['Ask one group how you can help','Put the next event on your calendar'],["Draft a message asking for volunteers","Plan a one hour event step by step"]],
  business:['Business','What you are building','#1C7ED6','bars','towers',1,['Write the next step for your main project','Follow up with one customer'],["Draft a follow-up to a customer","List the risks in my next step"]],
  travel:['Adventure','Places to see','#0C8599','plane','ship',1,['Pick one place for this year','Work out what the trip would cost'],["Compare three places for a short trip","Make a packing list for five days"]]
};
const HABITS={'Sleep by my bedtime':['health',7],'Move for 20 minutes':['health',4],'Drink enough water':['health',7],'Read 10 pages':['self',5],'Pray on time':['faith',7],'Read Quran':['faith',7],'Quiet time or reflection':['self',5],'Study for 30 minutes':['school',5],'No phone in bed':['health',7],'Write in a journal':['self',3],'Message or call family':['family',3],'Tidy for 10 minutes':['home',5],'Track spending':['money',3],'Practise a skill':['creative',4]};
const APPS={'Google Calendar':'https://calendar.google.com/','Gmail':'https://mail.google.com/','Outlook':'https://outlook.live.com/mail/','iCloud':'https://www.icloud.com/','WhatsApp':'https://web.whatsapp.com/','Messages':'https://messages.google.com/web/','Discord':'https://discord.com/channels/@me','Telegram':'https://web.telegram.org/','Google Drive':'https://drive.google.com/','Google Classroom':'https://classroom.google.com/','Canvas':'https://www.instructure.com/canvas/login','Notion':'https://www.notion.so/','Spotify':'https://open.spotify.com/','YouTube':'https://www.youtube.com/','Instagram':'https://www.instagram.com/','Canva':'https://www.canva.com/','Quran':'https://quran.com/','GitHub':'https://github.com/','LinkedIn':'https://www.linkedin.com/','Maps':'https://maps.google.com/'};
const CITIES={'Phoenix':[33.45,-112.07],'Los Angeles':[34.05,-118.24],'San Francisco':[37.77,-122.42],'Seattle':[47.61,-122.33],'Denver':[39.74,-104.99],'Dallas':[32.78,-96.8],'Houston':[29.76,-95.37],'Chicago':[41.88,-87.63],'Minneapolis':[44.98,-93.27],'Detroit':[42.33,-83.05],'Atlanta':[33.75,-84.39],'Miami':[25.76,-80.19],'Washington DC':[38.91,-77.04],'Philadelphia':[39.95,-75.17],'New York':[40.71,-74.01],'Boston':[42.36,-71.06],'Toronto':[43.65,-79.38],'London':[51.51,-.13],'Paris':[48.86,2.35],'Istanbul':[41.01,28.98],'Cairo':[30.04,31.24],'Makkah':[21.42,39.83],'Dubai':[25.2,55.27],'Karachi':[24.86,67.01],'Delhi':[28.61,77.21],'Dhaka':[23.81,90.41],'Kuala Lumpur':[3.14,101.69],'Jakarta':[-6.21,106.85],'Sydney':[-33.87,151.21]};
