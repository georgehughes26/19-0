// Career Mode (quick version): the moments a season stops for.
//
// M(id, kind, [minTier, maxTier], format, title, situation, options, extra)
//   kind    bat | bowl | any (a match: the outcome adds a real score to your season) · life (off the pitch)
//   tier    1 local club, 2 county 2nds, 3 county
//   format  cc four-day · t20 · test · t20i · fr franchise · null any. Decides the month and which attributes set the odds
//   extra   news: shown as a breaking news pop-up · when: state => boolean · home: county players only, never England regulars · during: only in months that competition is on · slot: big days the engine places itself · once
// Option: [label, risk, good text, good effects, bad text, bad effects, extra]
//   risk    0 certain, 1 safe, 2 bold, 3 gamble
//   effects F form, C coach's trust, B fitness, £ thousands, X fame, and the attributes:
//           % money as a share of a year's pay, D distracted for n months, Z on a high for n months
//           a Technique/Control (four-day), p Power/Variation (T20), n Temperament/Threat (pressure)
// Tokens: {club} {coach} {agent} {fam} {Fam} {pro} {mate} {opp} {opps} {home} {franchise}
//
// TONE: play it straight. Real cricket decisions, short sentences. A dry line now and then, no gags.
// {mate} and {opp} are REAL county players in county cricket, so nothing embarrassing ever happens to them.
// LEVELS: clubs and county 2nds never mention England, the Blast or the national press. scripts/test-career.js checks this.
const CAREER_MOMENTS = [];
const M = (id, kind, tier, fmt, title, text, opts, extra) =>
  CAREER_MOMENTS.push({ id, kind, tier, fmt, title, text, opts, ...(extra || {}) });

// ── BATTING ─────────────────────────────────────────────────────────────
M('collapse', 'bat', [1, 3], null, '20 for 4', 'You walk out with the ball swinging and the top order gone. {opp} is bowling and there is a long way to go.', [
  ['Dig in and bat time', 1, 'You see off the new ball and the innings is rebuilt around you.', 'F+6 C+6 a+1', 'You get stuck, then get out. The collapse carries on.', 'F-5'],
  ['Hit them off their length', 2, 'The field spreads and the bowlers lose their way. The game turns in an hour.', 'F+9 C+5 p+1 X+4', 'Caught in the ring. It looked like panic from the balcony.', 'F-7 C-5'],
]);
M('nineties', 'bat', [1, 3], 'cc', 'Stuck in the nineties', 'You have been on 96 for half an hour. {opps} have brought the field in and nobody is giving you a single.', [
  ['Wait for the bad ball', 1, 'It comes in the end. Hundred.', 'F+9 a+1 X+5', 'You play around a straight one. Four short.', 'F-3', { good: [100, 128], bad: [96, 96] }],
  ['Go over the top', 2, 'Down the ground, over the rope. That is how to get there.', 'F+11 n+1 X+7', 'Mid-off takes it above his head. Four short.', 'F-5 C-2', { good: [102, 164], bad: [96, 96] }],
]);
M('green-top', 'bat', [2, 3], 'cc', 'A green one', 'You have been put in on a pitch the same colour as the outfield, with low cloud overhead.', [
  ['Leave well and wear it', 1, 'You leave, you block, you take a few on the body. It is worth double what the book says.', 'F+5 C+7 a+2 B-3', 'One nips back and takes off stump.', 'F-5'],
  ['Counter-attack', 2, 'You take on the new ball and win. They never get the field right.', 'F+9 p+1 X+4', 'Nicked off driving in the third over.', 'F-6 C-4'],
]);
M('chase', 'bat', [2, 3], 't20', 'Twelve an over', 'You need 72 from six overs with {mate} at the other end. {opp} has two left to bowl.', [
  ['See him off, target the others', 1, 'You pick the right two overs and win it with four balls left.', 'F+7 C+6 n+1', 'The rate gets away from you while you wait.', 'F-4 C-2'],
  ['Take him on now', 2, 'Twenty-four off his next over. The game is done.', 'F+11 p+2 X+6', 'You miss a slower ball and the chase goes with you.', 'F-6'],
]);
M('last-ball', 'bat', [1, 3], 't20', 'Four needed, one ball', 'Everyone is on the rope. {opp} has not missed his yorker yet.', [
  ['Stay deep and hit straight', 2, 'You get under it. Back past him, one bounce, four.', 'F+10 n+2 X+6 C+4', 'You dig it out for one. Not enough.', 'F-4'],
  ['Commit early and ramp it', 3, 'You were moving before he let go. Fine leg never had a chance.', 'F+13 p+2 X+10 C+4', 'He saw you move. Bowled.', 'F-7 C-4'],
]);
M('spin-trap', 'bat', [2, 3], 'cc', 'Turning square', 'Day three and the pitch has gone. {opp} has four men round the bat.', [
  ['Sweep hard and often', 2, 'He has to move the field, and then you have him.', 'F+8 a+2 X+4', 'Top edge. Plenty of catchers under it.', 'F-5'],
  ['Trust your defence', 1, 'Soft hands, long session. You are still there at the close.', 'F+4 C+6 a+1', 'Bat-pad, short leg. It only needed one.', 'F-5', { no: 1 }],
]);
M('short-ball', 'bat', [1, 3], null, 'The short stuff', '{opp} has worked you out. Two men back for the hook, and everything is at your ribs.', [
  ['Keep hooking', 2, 'You get one in the middle, then another. He goes back to a full length.', 'F+9 p+1 X+3', 'Straight to the man he put there for it.', 'F-6 C-4'],
  ['Sway and wait', 1, 'You leave him to tire himself out and cash in after lunch.', 'F+5 C+4 a+1', 'You glove one behind. It costs you your wicket and a week in a splint.', 'B-8 F-3'],
]);
M('no3', 'bat', [2, 3], null, 'A new position', '{coach} wants you at number three. It is the job you have always asked for, and you will face the new ball every week.', [
  ['Take it', 2, 'You look like you have batted there for years.', 'C+8 a+2 F+5 X+3', 'You are in early every time, and out early most times.', 'F-8 C+1 a+1'],
  ['Ask to stay in the middle order', 0, 'He gives it to somebody else. You carry on doing what works.', 'F+3 C-5'],
]);
M('bat-long', 'bat', [3, 3], 'cc', 'Save the game', 'Two sessions left, five wickets down, no chance of winning. {opps} have a new ball coming.', [
  ['Block everything', 1, 'You bat until they shake hands. The dressing room stands up for you.', 'C+10 n+2 X+4', 'You last two hours. You needed to last three.', 'C+2 F-3', { no: 1 }],
  ['Score, so they cannot attack', 2, 'The slips disappear one by one. The game is safe before tea.', 'F+9 C+5 X+5', 'Caught at cover trying to save a match. It will be mentioned.', 'C-9 F-4'],
]);
M('powerplay', 'bat', [2, 3], 't20', 'First six overs', '{coach} has moved you up to open today. The analyst says {opps} go for eight an over in the powerplay. {coach} wants twelve.', [
  ['Go from ball one', 2, 'You have fifty before the field goes back.', 'F+9 p+2 X+3', 'Out in the first over, trying to do as you were told.', 'F-4', { good: [52, 84], bad: [0, 6] }],
  ['Pick your two overs', 1, 'You take 38 off the two you wanted and bat into the middle overs.', 'F+6 C+4 n+1', 'The two overs you picked were bowled by somebody else.', 'F-3 C-3', { good: [40, 62] }],
], { home: 1 });
M('declare', 'bat', [3, 3], 'cc', 'Declaration coming', 'You are 170 not out. The captain gives you three overs before he calls you in. A double hundred would need a boundary every other ball.', [
  ['Go for it', 3, 'You get there with a six. There are not many of those.', 'F+12 X+12 p+1', 'Caught on the rope. Still a big hundred.', 'F+2', { good: [200, 214], bad: [176, 188] }],
  ['Bat for the team', 0, 'You push it around, and he declares on time. He notices.', 'C+9 F+5', '', '', { good: [178, 189], no: 1 }],
]);
M('club-pro', 'bat', [1, 1], null, 'The overseas pro', '{opps} have a professional who has played international cricket. He is bowling, and he has been told you are the one to watch.', [
  ['Play him on merit', 1, 'You get through his spell and make him work for it. He has a word with your coach afterwards.', 'F+6 C+5 n+1', 'He is simply too good today. You learn plenty.', 'F-3 a+1'],
  ['Go after him', 2, 'You hit him out of the attack. People have started turning up to watch you.', 'F+10 p+1 X+4', 'He bowls you with one you never saw.', 'F-5'],
]);

// ── BOWLING ─────────────────────────────────────────────────────────────
M('hat-trick', 'bowl', [1, 3], null, 'On a hat-trick', 'Two in two. {opp} is on his way in and the captain has asked you what field you want.', [
  ['Full and straight', 1, 'Through him. A hat-trick, and the ball is yours to keep.', 'F+10 X+8 n+1', 'He keeps it out. You get him later on.', 'F+2', { good: [3, 5], bad: [3, 4] }],
  ['The bouncer he will not expect', 3, 'Glove, slip, hat-trick. He was waiting for the full one.', 'F+13 X+11 n+2 C+3', 'He was expecting it.', 'F-3', { good: [3, 6], bad: [2, 3] }],
]);
M('last-over', 'bowl', [1, 3], 't20', 'Nine to defend', 'Last over. The captain throws you the ball. {opp} is on strike and well set.', [
  ['Back your yorker', 2, 'Six out of six. You win by three runs.', 'F+11 p+2 X+6 C+6', 'You miss your length twice. That is all it takes.', 'F-7'],
  ['Take pace off', 1, 'He is through the shot too early, and the next man never gets going.', 'F+7 C+5 p+1', 'He waits, and hits it out of the ground.', 'F-6 C-2'],
]);
M('flat-deck', 'bowl', [2, 3], 'cc', 'Nothing in the pitch', '{opps} are 340 for 2. You have bowled twenty overs and the captain wants another spell.', [
  ['Run in hard', 2, 'You get three on a pitch where nobody else gets any.', 'C+10 n+2 X+4 B-7', 'You give everything and get nothing.', 'B-9 C+3 F-3', { good: [3, 3], bad: [0, 0] }],
  ['Bowl dry', 1, 'You give them nothing to hit. The wickets fall at the other end, and he knows why.', 'C+8 a+2', 'You keep it quiet for an hour, then they cut loose.', 'F-4', { good: [0, 2] }],
  ['Say you need a rest', 0, 'You save your legs for the second innings.', 'B+4 C-6', '', '', { good: [1, 2] }],
]);
M('new-ball', 'bowl', [2, 3], 'cc', 'New ball, green pitch', 'Cloud cover, grass on the pitch, and the ball is in your hand. {mate} has the other end.', [
  ['Pitch it up and look for swing', 1, 'They cannot leave you and they cannot hit you.', 'F+9 a+2 X+4 C+3', 'Too full. You are driven out of the attack.', 'F-6 C-4'],
  ['Hit the pitch hard', 2, 'Two edges, one broken bat, and they are in all sorts of trouble.', 'F+10 n+2 X+5', 'Too short, on this pitch of all pitches.', 'F-7 C-6'],
]);
M('drops', 'bowl', [1, 3], null, 'Dropped again', 'The third chance off your bowling has gone down, all to the same man. {pro} is standing at slip looking at the floor.', [
  ['Tell him to forget it', 0, 'He holds the next one. The side is better for it.', 'C+7 F+3', '', '', { good: [2, 4] }],
  ['Take the fielders out of it', 2, 'You go straighter and hit the stumps yourself.', 'F+10 a+1 X+3', 'You strain for too much and spray it everywhere.', 'F-6 B-3'],
]);
M('tail', 'bowl', [1, 3], null, 'The last pair', 'Their last two have put on seventy and the game is drifting. The captain hands it back to you.', [
  ['Off stump, every ball', 1, 'He misses, you hit.', 'F+6 C+5', 'He keeps not missing.', 'F-5'],
  ['Go short and hurry him', 2, 'He fends to gully. Finished.', 'F+8 n+1 C+4', 'He takes you on and it comes off for him.', 'F-7 C-3'],
]);
M('day-four', 'bowl', [2, 3], 'cc', 'Last day', '{opps} need 90 with six wickets left. The pitch is wearing and the light is going.', [
  ['Keep the pressure on', 1, 'You build it over after over, until something gives.', 'F+8 C+7 a+2 X+4', 'They knock it off in singles.', 'F-4'],
  ['Attack with everything', 2, 'Four wickets in a spell nobody at the ground will forget.', 'F+11 n+2 X+8', 'You leak too many, too fast. It is over by lunch.', 'F-6 C-3'],
]);
M('death', 'bowl', [2, 3], 't20', 'Overs seventeen and nineteen', '{coach} wants you to bowl at the death in the T20s. It is the hardest job in the side.', [
  ['Take the job', 2, 'You find a wide yorker and people start asking how you do it.', 'p+3 F+6 C+5', 'You find out why nobody wanted it.', 'F-7 p+1 C+2'],
  ['Ask for the powerplay instead', 1, 'He gives you the new ball and you make it count.', 'F+6 a+1', 'He says no, and remembers that you asked.', 'C-6'],
], { home: 1 });
M('long-spell', 'bowl', [2, 3], 'cc', 'One more over', 'You have bowled 26 overs and your side is sore. They are eight down with half an hour left.', [
  ['Keep going', 2, 'You get both of them. You will feel it for a fortnight.', 'C+11 X+6 n+1 B-10', 'They hang on, and you have done yourself some damage.', 'B-15 C+4'],
  ['Hand it over', 0, 'Somebody else finishes the job. Your side thanks you in the morning.', 'B+4 C-2', '', '', { good: [2, 4] }],
]);
M('set-bat', 'bowl', [1, 3], null, 'He is set', '{opp} is on 80 and has your bowling timed. The captain asks if you have a plan.', [
  ['Bore him out', 1, 'Eight overs outside off stump. He throws his bat at the ninth.', 'F+6 a+2 C+4', 'He is not bored. He gets a big one.', 'F-4'],
  ['Set him up for the slower one', 2, 'Three quick ones, then the change. He is early on it.', 'F+9 p+2 X+3', 'He reads it out of your hand.', 'F-6'],
]);
M('club-hill', 'bowl', [1, 1], null, 'Up the hill, into the wind', 'Your captain wants you at the bad end so that {pro} can have the good one. A county scout is here today.', [
  ['Get on with it', 1, 'You bowl fifteen overs without a bad one. The scout writes something down.', 'C+8 a+2 F+4', 'It is hard work, and it looks like it.', 'C+4 F-4'],
  ['Ask for the other end', 2, 'He gives it to you, and you take the top off the innings.', 'F+9 X+3 n+1', 'He says no, in front of everybody.', 'C-7 F-3'],
]);

// ── ANY PLAYER, IN A MATCH ──────────────────────────────────────────────
M('captain', 'any', [2, 3], null, 'You are captain today', 'The captain is injured, and {coach} has picked you ahead of three senior players.', [
  ['Lead from the front', 2, 'You put yourself in the hardest spots, and it works.', 'C+9 F+7 n+2 X+5', 'You try to do all of it yourself.', 'C-5 F-6'],
  ['Lean on the senior players', 1, '{pro} tells you what he sees and you make good decisions. You look ready for this.', 'C+8 n+1', 'Too many voices. Nobody is sure who is in charge.', 'C-4'],
], { home: 1 });
M('niggle', 'any', [1, 3], null, 'Carrying something', 'Your hamstring is tight on the morning of a big match. {coach} asks how it is.', [
  ['Say you are fine', 2, 'It loosens up, and you have a good day.', 'C+7 F+6 X+2 B-5', 'It goes in the first hour.', 'B-20 C-3 F-4'],
  ['Tell him the truth', 0, 'He rests you. You miss the match and nothing worse.', 'B+7 C+1 F-2', '', '', { skip: 1 }],
]);
M('final', 'any', [3, 3], 't20', 'Quarter-final night', 'A full house for the Blast quarter-final. {coach} wants to know if you want the big moments or would rather settle in.', [
  ['Give me the big moments', 2, 'You own the night. The county has not had one like it in years.', 'F+11 X+10 C+6 n+2', 'It is too big for you tonight.', 'F-7 C-3 n+1'],
  ['Settle in first', 1, 'A steady hand on a loud night.', 'F+5 C+5 X+3', 'By the time you are settled, it is over.', 'F-4'],
], { home: 1 });
// ── OFF THE PITCH ───────────────────────────────────────────────────────
M('job', 'life', [1, 1], null, 'Work or cricket', 'Your employer wants you on Saturdays. You cannot do both.', [
  ['Quit and go all in', 2, 'You train every day, and it shows quickly.', 'a+2 p+2 n+1 F+5 £-2', 'You train every day, but the money worries follow you out to the middle.', 'a+1 p+1 F-5 £-3'],
  ['Swap to nights', 1, 'You are tired, but you do not miss a game.', 'C+6 £+2 B-4', 'Your body has nothing left by the weekend.', 'B-10 F-4 £+2'],
], { when: s => s.age >= 17 && s.age <= 20, once: 1 });
M('old-pro', 'life', [1, 3], null, 'Extra work with {pro}', '{pro} has played for twenty years. He offers to stay behind with you every week, on one condition: you do it his way.', [
  ['Do it his way', 1, 'It feels wrong for a month, then suddenly it does not.', 'a+4 C+3', 'It feels wrong for a month, and then it still does.', 'F-7 a+1'],
  ['Pick his brain instead', 0, 'He talks you through how he handles pressure. You write it all down.', 'n+3'],
], { flag: 'pro' });
M('analyst', 'life', [2, 3], null, 'The numbers', 'The analyst has found a weakness. Opponents will find it too. Fixing it means changing something you have done since you were ten.', [
  ['Change it now', 2, 'Three difficult weeks, and then you are a better player.', 'a+4 p+1 F-2', 'You lose what you had and have not found the new thing yet.', 'F-10 a+1'],
  ['Wait for the winter', 0, 'You manage it for now. A few opponents have clearly read the same report.', 'F-3 a+1 C+2'],
]);
M('t20-coach', 'life', [2, 3], null, 'White-ball specialist', 'A T20 coach is in town for a fortnight. {coach} thinks it might hurt your four-day game.', [
  ['Go to every session', 1, 'You come back with shots and balls you did not have.', 'p+4 a-1 C-2', 'You come back confused about both formats.', 'p+1 a-2 F-5'],
  ['Stick to the basics', 0, 'You spend the fortnight on your four-day game instead.', 'a+2 C+4'],
]);
M('late-night', 'life', [1, 3], null, 'The night before', 'It is {pro}\'s birthday. Everyone is going out, and there is a match tomorrow at eleven.', [
  ['Go, and leave early', 1, 'You show your face, and you are in bed by half ten.', 'C+3 F+4', 'You did not leave early.', 'B-6 C-6 F-3'],
  ['Stay in', 0, 'You sleep well. A few people mention that you were not there.', 'B+4 F+2 C+1'],
], { when: s => s.age >= 18 });
M('press', 'life', [3, 3], null, 'A question about the coach', 'A reporter asks whether {coach} is the right man for {club}. It has been a bad week and the tape is running.', [
  ['Back him, publicly', 0, 'He reads it. He does not say anything, but he reads it.', 'C+10'],
  ['Say what you really think', 3, 'You are honest and fair, and things start to change.', 'C+4 X+7 n+2 F+4', 'It is the back page by morning.', 'C-16 F-4 X+1'],
]);
M('scan', 'life', [2, 3], null, 'The scan', 'The physio is worried about your back and wants a scan. If it shows anything, you will miss a month.', [
  ['Have it now', 0, 'It is a small stress reaction, caught early.', 'B+16 F-4'],
  ['Wait until September', 2, 'It holds together. You get your scan with the season done.', 'C+5 B+2', 'It does not hold together.', 'B-24 F-5'],
], { when: s => s.body < 66 });
M('loan', 'life', [2, 2], null, 'A week with the first team', 'There is an injury and you are called into the first-team squad. You will probably carry drinks.', [
  ['Train like you are playing', 1, 'You bowl and bat at the best players in the county and do not look out of place.', 'C+9 a+1 p+1 n+1', 'You try too hard and look nervous.', 'C-2 F-4 n+1'],
  ['Watch and learn', 0, 'You see how they prepare. You start doing the same.', 'n+3 a+1'],
]);
M('family', 'life', [1, 3], null, 'News from home', 'Your {famword} is in hospital. It is not life-threatening, but it is a big week for the club.', [
  ['Go home', 0, 'You are there when it matters. {coach} tells you to take as long as you need.', 'F+6 C-1 X+3'],
  ['Play, then drive back at night', 1, 'You play well and you make visiting hours. You are exhausted.', 'F+4 C+6 B-7', 'You are not really in either place.', 'F-9 B-5'],
], { once: 1 });
M('partner', 'life', [2, 3], null, 'Somebody new', 'You have met someone. They have a job, a life and no interest in cricket, which is a relief. You are away for the next three weeks.', [
  ['Make it work', 1, 'Late trains and long phone calls. You are happier than you have been for a long time.', 'F+9 B-3 n+1', 'You are always one train behind.', 'F-5 B-3', { flag: 'partner' }],
  ['Put cricket first', 0, 'You tell yourself there will be time later.', 'C+3 a+1 F-2'],
], { once: 1, when: s => s.age >= 20 });
M('child', 'life', [2, 3], null, 'A baby on the way', 'The baby is due in the middle of the season. {club} say they will support whatever you decide.', [
  ['Take the month off', 0, 'You miss some cricket and nothing else.', 'F+7 B+7 C-1 X+4'],
  ['Miss one match only', 1, 'You are back within a week, playing on no sleep and enjoying every minute.', 'F+8 B-6 C+4 X+2', 'Your body is at the ground. The rest of you is at home.', 'F-7 B-6'],
], { once: 1, when: s => s.flags.partner && s.age >= 25 });
M('sponsor', 'life', [3, 3], null, 'A kit deal', '{agent} has two offers. One pays more, but it is not equipment you would choose to use.', [
  ['Take the money', 1, 'You get used to it quickly enough.', '£+45 F+1', 'You never quite trust it.', '£+45 F-7'],
  ['Keep what works', 0, 'Less money, same feel.', '£+14 F+4'],
], { once: 1 });
M('youngster', 'life', [3, 3], null, 'The next one', 'An eighteen-year-old has joined the squad. He is very good, he does what you do, and he has asked you for help.', [
  ['Give him everything', 0, 'He improves quickly. So does the way people talk about you.', 'C+8 X+6 n+1'],
  ['Keep a few things back', 0, 'You are polite about it. He works it out.', 'F+3 C-4 a+1'],
], { once: 1, when: s => s.age >= 27, flag: 'mentor' });
M('dressing-row', 'life', [2, 3], null, 'A row in the dressing room', 'Two senior players have fallen out and the squad is taking sides. {coach} has not noticed yet.', [
  ['Get them in a room', 2, 'It takes an hour, and it is over. People look at you differently now.', 'C+8 n+2 X+3', 'Now three of you have fallen out.', 'C-6 F-5'],
  ['Stay out of it', 0, 'You keep your head down and concentrate on your own game.', 'F+3 C-2'],
]);
M('diet', 'life', [1, 3], null, 'The fitness test', 'You came near the bottom in the bleep test. {coach} read the results out.', [
  ['Get properly fit', 1, 'Six weeks of early mornings. You are quicker, stronger, and you last longer.', 'B+15 C+5 F+2', 'You push too hard and pull something.', 'B-9 C+2'],
  ['Tell him runs and wickets matter more', 3, 'You back it up on the field, and he lets it go.', 'F+8 X+2', 'He disagrees.', 'C-12 B-2'],
]);
M('dry-run', 'life', [1, 3], null, 'Out of form', 'Nothing is going right. You have tried everything you usually try.', [
  ['Go back to basics', 1, 'Hours of simple work with nobody watching. It comes back.', 'F+13 a+1', 'You think about it even more.', 'F-3'],
  ['Take a few days away', 1, 'You do not pick up a bat or ball for four days. It turns out that was the answer.', 'F+11 B+6', 'You come back exactly as you left.', 'F-2 B+5'],
], { when: s => s.form < 46 });
M('hot-streak', 'life', [3, 3], null, 'People are talking', 'You are in the form of your life and there is a piece about you in a national paper. {agent} says there is interest from bigger counties.', [
  ['Keep your head down', 0, 'You do not read it. You carry on.', 'F+3 C+6'],
  ['Let {agent} make some noise', 2, 'Everybody knows your name by the end of the week.', 'X+6 £+12 F+4', '{coach} hears about it from somebody else.', 'C-11'],
], { when: s => s.form > 56, home: 1 });

// ── BREAKING NEWS ───────────────────────────────────────────────────────
// Everyone in these stories is invented. D and Z change how you play for the next few months.
const N = (id, tier, title, text, opts, extra) => M(id, 'life', tier, null, title, text, opts, { news: 1, once: 1, ...(extra || {}) });
N('n-nightclub', [3, 3], 'Player pictured outside club at 3am', 'It is you, it is a Thursday, and you had a match on the Friday. The photo is everywhere.', [
  ['Own up and apologise', 1, 'You say sorry once and mean it. It is gone by Monday.', 'C+3 X+1', '{coach} accepts it. He also fines you.', 'C-7 %-6 D1'],
  ['Say it is an old photo', 3, 'Nobody can prove otherwise.', 'F+3', 'Somebody finds the date in the background.', 'C-15 D3 X-3'],
]);
N('n-voicenote', [3, 3], 'Leaked voice note mocks team-mates', 'You sent it to one friend. In it, you rank the whole squad, and you are honest.', [
  ['Apologise to each of them', 1, 'It takes a whole day. Most of them laugh in the end.', 'C+4 n+1', 'Two of them do not take the apology.', 'C-8 D2'],
  ['Find out who leaked it', 2, 'It was not a friend after all. The dressing room moves on.', 'F+4 n+1', 'You accuse the wrong person.', 'C-12 D3'],
]);
N('n-fixer', [3, 3], 'Police investigate spot-fixing in T20 cricket', 'You go cold reading it. A man in a hotel bar offered you money last month for one bad over. You said no, and you told nobody.', [
  ['Report it today', 0, 'It is a long interview and a weight off your mind. They thank you for coming forward.', 'n+2 X+5 D1'],
  ['Say nothing', 3, 'Your name never comes up.', 'F+2', 'Your name comes up. You are fined for not reporting it, and people wonder.', '%-40 C-14 D3 X-8'],
]);
N('n-supplement', [3, 3], 'Batch of protein powder recalled', 'It contains a banned substance. There is a tub of it in your kitchen, half empty, and testers are at the ground this week.', [
  ['Tell the team doctor now', 0, 'You sit out while they test you. You are cleared, but it is a long three weeks.', 'D1 C+4 X+1'],
  ['Say nothing and hope', 3, 'They test somebody else.', 'B+3', 'They test you. You are cleared on appeal, after the worst month of your life.', 'D4 %-25 C-9 X-5'],
]);
N('n-oldposts', [3, 3], 'Old posts resurface', 'Somebody has been through everything you wrote online when you were fifteen. Some of it is bad.', [
  ['Front up in person', 1, 'You answer every question. People can see you have grown up.', 'n+2 X+3', 'It keeps the story going for another week.', 'D2 F-4'],
  ['Let {agent} release a statement', 1, 'It is dull, and it works.', 'C+1', 'It sounds like {agent} wrote it.', 'D2 X-3 %-5'],
]);
N('n-coachsacked', [3, 3], '{coach} sacked', 'The club has announced it at seven in the morning. You find out the same way everyone else does.', [
  ['Thank him in public', 0, 'The new man sees that you are loyal. He is not sure if that is good.', 'C-3 X+2 F+3'],
  ['Get to the new coach first', 2, 'You are the first player he speaks to, and he remembers it.', 'C+12 F+3', 'He finds it a bit much.', 'C-9'],
], { newcoach: 1, home: 1 });
N('n-unpaid', [3, 3], '{club} miss payroll', 'The county has run out of money until the end of next month. Players are talking about refusing to train.', [
  ['Play on without pay', 0, 'It hurts, and nobody at the club forgets it.', '%-15 C+12 X+4'],
  ['Lead the players\' meeting', 2, 'You get everyone a date and a guarantee. They paid.', 'n+2 X+5 C+3', 'It drags on for weeks and everyone is thinking about money.', 'D3 %-15 C-6'],
], { home: 1 });
N('n-agent', [3, 3], 'Agent accused of stealing from players', 'It is not {agent}, it is a partner at the same firm. But they have handled all your money for years.', [
  ['Pay for an audit', 0, 'Everything is there. It cost you, but you sleep.', '%-10 Z1'],
  ['Trust {agent}', 2, 'You were right to. {agent} does not forget it.', '%+12 F+4', 'A good part of it has gone.', '%-60 D3'],
], { when: s => s.money > 100 });
N('n-crash', [3, 3], 'Sponsored car found in village pond', 'You were not in it. Your cousin was. It has your name down the side.', [
  ['Pay for it and laugh about it', 0, 'The photo becomes the best publicity the garage ever had.', '%-8 X+3 F+2'],
  ['Say it was stolen', 3, 'The garage sends you another one.', '%+5', 'Your cousin tells the truth in front of a policeman.', 'D2 C-9 %-15 X-4'],
]);
N('n-exstory', [3, 3], 'My life with a cricketer', 'Someone you used to go out with has sold their story. About half of it is true.', [
  ['Say nothing at all', 1, 'It is one weekend of jokes in the slips.', 'n+2', 'There is a part two.', 'D3 F-3'],
  ['Go to a lawyer', 2, 'They print a correction, and they pay.', '%+15 F+3', 'The court case is a bigger story than the story.', '%-30 D3'],
], { when: s => s.age >= 21 });
N('n-tamper', [3, 3], 'Umpires change the ball', 'The cameras caught a team-mate rubbing something on it. Reporters are asking who knew. You saw him do it.', [
  ['Tell the truth', 0, 'He is banned for a month. The dressing room is very quiet around you.', 'C-6 X+5 n+1 D1'],
  ['Say you saw nothing', 2, 'It blows over, and he owes you.', 'C+8', 'There is footage of you watching him do it.', 'D3 X-8 %-20'],
]);
N('n-viral', [1, 3], 'Is this the worst dropped catch ever?', 'It is yours. Eleven million people have watched it, and somebody has added music.', [
  ['Join in with the joke', 1, 'You post it yourself. People decide that they like you.', 'X+4 F+4 Z1', 'You are now the dropped catch person.', 'F-4 D1'],
  ['Stay off your phone', 0, 'You see it only twice, both times on the team bus.', 'n+1 F-2'],
]);
N('n-podcast', [3, 3], 'Star slams the schedule', 'You said on a podcast that players are being run into the ground. The board want you to take it back.', [
  ['Stand by it', 2, 'Forty players back you in public, and the board find a free week.', 'X+8 B+10 n+1', 'You are fined, and you are on your own.', '%-15 C-8 D2'],
  ['Clarify what you meant', 0, 'You meant exactly what you said, but now it is over.', 'C+3 X-2'],
]);
N('n-takeover', [3, 3], 'Investors buy into {club}', 'The new owners have promised big signings. One of them would play in your position.', [
  ['Welcome the competition', 1, 'You train harder than you have for years.', 'F+7 a+1 p+1', 'He is very good. You look over your shoulder all summer.', 'D2 F-4'],
  ['Ask for a guarantee', 2, 'You get it, with a bonus.', '%+25 C+4', 'They do not like being asked.', 'C-12'],
], { home: 1 });
N('n-fan', [3, 3], 'Player in row with supporter', 'He had been shouting about your family since the start of play. You walked over to the boundary. It was filmed.', [
  ['Invite him to meet you', 1, 'He is embarrassed, and he buys you a drink. That is the picture they print.', 'X+5 n+2', 'He brings a reporter with him.', 'D2 X-2'],
  ['Say he deserved it', 3, 'The whole ground sings your name the next day.', 'Z3 F+6 X+4', 'You are banned for two matches and fined.', '%-12 C-10 D2'],
]);
N('n-speeding', [3, 3], 'Player faces driving ban', 'Ninety-four on the way to an away match, which you were late for anyway.', [
  ['Take the ban', 0, 'Six months of trains and lifts from {pro}.', '%-3 F-2 B-2'],
  ['Hire an expensive lawyer', 2, 'You keep your licence, and lose some sympathy.', '%-12 X-1', 'You lose the case, the licence and the money.', '%-15 D2'],
]);
N('n-hero', [1, 3], 'Cricketer pulls man from river', 'You were walking the dog. You did what anyone would do, and now there are cameras outside your house.', [
  ['Do one interview', 0, 'Everyone is proud of you. The ground stands up when you walk out.', 'Z3 X+8'],
  ['Do all of them', 2, 'You are on every sofa in the country, and somebody offers you a book.', '%+30 X+10 Z1', 'You are tired of the story before anyone else is.', '%+15 D2 B-5'],
]);
N('n-burglary', [3, 3], 'Player\'s home burgled during match', 'They knew you would be on television. Nobody was hurt, but your first cap is gone.', [
  ['Go home for a week', 0, 'You change the locks and get some sleep. The cap turns up at an auction house.', 'B+5 C-2 F-1'],
  ['Play on', 2, 'It is a relief to think about something else.', 'F+7 C+5', 'You check your phone between every over.', 'D3'],
], { when: s => s.caps.test + s.caps.t20 > 0 });
N('n-taxbill', [3, 3], 'Sports stars face huge tax bills', 'The film scheme you put money into was not really about films.', [
  ['Pay it all now', 0, 'It hurts once, and then it is over.', '%-45'],
  ['Fight it', 3, 'You win. Hardly anybody does.', '%+10 F+3', 'You lose, with interest and in public.', '%-80 D3 X-3'],
], { when: s => s.flags.scheme });
N('n-restaurant', [3, 3], 'Cricketer\'s restaurant gets its first review', 'You own a third of it. The critic from the national paper came on Saturday.', [
  ['Put more money in', 2, 'Four stars. You cannot get a table there yourself.', '%+50 X+2', 'One star. It closes by Christmas.', '%-35 D1'],
  ['Sell your share', 0, 'You get most of it back.', '%+12'],
], { when: s => s.flags.restaurant });

// ── MONEY AND LIFE ──────────────────────────────────────────────────────
M('scheme', 'life', [3, 3], null, 'A clever way to save tax', 'Half the dressing room has put money into a film investment scheme. The man who runs it has a very nice watch.', [
  ['Put some in', 0, 'The first payment arrives on time.', '%+25', '', '', { flag: 'scheme' }],
  ['Stay out of it', 0, 'They call you boring. You can live with that.', 'n+1 C-1'],
], { once: 1, when: s => s.money > 60 });
M('restaurant', 'life', [3, 3], null, 'A business idea', 'A friend is opening a restaurant and wants you as a partner. He has never run one, but he is very keen.', [
  ['Go in with him', 0, 'Your name is over the door. It opens in the spring.', '%-25 F+2', '', '', { flag: 'restaurant' }],
  ['Say no', 0, 'He understands. He asks {pro} instead.', 'F+1'],
], { once: 1, when: s => s.money > 60 });
M('fam-loan', 'life', [2, 3], null, 'Family and money', '{Fam} needs help with the mortgage, and has not told anybody else.', [
  ['Pay it off', 0, 'Nobody mentions it again, but there is a cake every time you visit.', '%-30 Z2 X+3'],
  ['Give what you can spare', 0, 'It helps. You both know it is not enough.', '%-8 F-2'],
], { once: 1, when: s => s.money > 12 });
M('gambling', 'life', [2, 3], null, 'Cards on the team bus', 'It started as pennies. Last week somebody lost a month\'s pay, and it was nearly you.', [
  ['Walk away from it', 0, 'You read a book. A few others start doing the same.', 'n+2 C+3'],
  ['One more week', 3, 'You win it all back, and more.', '%+20 F+4', 'You do not.', '%-30 D2'],
], { once: 1, when: s => s.age >= 18 });
M('tv', 'life', [3, 3], null, 'Reality television', 'A dancing show wants you. It pays well, and rehearsals start before the season ends.', [
  ['Sign up', 2, 'You reach the final, and strangers wave at you in shops.', '%+40 X+6 Z1', 'You hurt your ankle in a tango.', '%+15 B-16 C-6'],
  ['Say no', 0, 'You watch it at home and feel fine about it.', 'C+4 F+1'],
], { once: 1, when: s => s.season > 4 });
M('house', 'life', [2, 3], null, 'Living with team-mates', 'Three of the squad are renting a big house and there is one room left. It is cheap, close to the ground and never quiet.', [
  ['Move in', 2, 'It is the best summer of your life.', 'Z3 C+3 %+4', 'Nobody sleeps, and nobody washes up.', 'B-10 D2'],
  ['Get your own place', 0, 'It costs more. You sleep eight hours a night.', '%-10 B+8'],
], { once: 1, home: 1, when: s => s.age >= 18 && s.age <= 23 });
M('clash-mate', 'life', [2, 3], null, 'Talk behind your back', 'A team-mate has been telling {coach} that you are not trying in training. You hear it from the kit man.', [
  ['Have it out with him', 2, 'He says sorry, and it is dealt with.', 'n+2 C+3 F+4', 'Now {coach} has heard two versions, and prefers his.', 'C-10 D2'],
  ['Answer it on the pitch', 1, 'Nobody says it again after the month you have.', 'F+8 C+5', 'You try too hard, and it shows.', 'F-6'],
], { once: 1 });

// ── FAME AND PROPERTY ───────────────────────────────────────────────────
M('sm-start', 'life', [2, 3], null, 'Behind the scenes', 'A team-mate films everything and wants to start a channel with you. It would be training, travel and the odd argument.', [
  ['Do it properly', 2, 'People love it. You are recognised in a supermarket.', 'X+8 Z1', 'It takes over. You are editing at midnight before a match.', 'X+3 D2 B-4'],
  ['Appear now and then', 0, 'You turn up in the background, mostly eating.', 'X+3'],
], { once: 1 });
M('sm-troll', 'life', [2, 3], null, 'Messages from strangers', 'You had a bad day yesterday, and four hundred people have written to tell you about it.', [
  ['Delete the apps for a month', 0, 'It is remarkable how quiet it gets.', 'n+2 F+4 X-3'],
  ['Reply to the worst one', 3, 'You are funny, and he apologises. It gets shared everywhere.', 'X+10 F+4', 'Now there are four thousand of them.', 'D3 F-4'],
], { when: s => s.fame >= 12 });
M('sm-brand', 'life', [2, 3], null, 'A paid post', 'A company will pay you to say you love their mattress. You have never slept on it.', [
  ['Post it', 1, 'Easy money, and the mattress is actually quite good.', '%+18 X+2', 'Everyone can tell. The comments are merciless.', '%+18 X-5 D1'],
  ['Only promote things you use', 0, 'You turn down the money. Your followers trust you a bit more.', 'X+4'],
], { when: s => s.fame >= 15 });
M('sm-stream', 'life', [2, 3], null, 'Playing games online', 'Thousands of people now watch you play video games on a Tuesday night. It pays better than you expected.', [
  ['Make it a regular thing', 2, 'It is a proper second income.', '%+30 X+7', 'You are tired every Wednesday, and {coach} knows why.', '%+12 B-9 C-7'],
  ['Keep it as a hobby', 0, 'It helps you switch off.', 'F+4 X+1'],
], { when: s => s.fame >= 25, once: 1 });
M('h-builders', 'life', [3, 3], null, 'The builders have gone', 'There is no kitchen, half a roof, and nobody is answering the phone.', [
  ['Pay someone else to finish it', 0, 'It is done in three weeks. You try not to look at the bill.', '%-18'],
  ['Track them down yourself', 2, 'They come back, a little embarrassed, and finish it for nothing.', 'n+1 F+3', 'You spend a month of your season chasing a man called Gary.', 'D3 %-10'],
], { when: s => s.own.home, once: 1 });
M('h-tenant', 'life', [3, 3], null, 'A call from the tenants', 'The boiler at your rental flats has broken, in the middle of a Test week.', [
  ['Pay an agency to handle it', 0, 'It is sorted before you hear any more about it.', '%-6 F+1'],
  ['Sort it out yourself', 2, 'It was a switch. You feel very capable.', 'F+3 n+1', 'You flood two of the flats.', '%-22 D2'],
], { when: s => s.own.rental });
N('n-party', [3, 3], 'Neighbours complain about player\'s party', 'It was a quiet housewarming until somebody shared the address. Three hundred people came.', [
  ['Apologise to the whole street', 1, 'You go door to door with cake. One of them asks for a photo.', 'X+4 n+1', 'They have already spoken to a reporter.', 'D2 C-4'],
  ['Post the video', 3, 'It is the most popular thing you have ever done.', 'X+14 Z1', 'The board have seen it too.', 'C-14 %-12 D2'],
], { when: s => s.own.home });
N('n-feud', [3, 3], 'Cricketers in online row', 'You liked a post that was rude about an opponent. It was an accident. Nobody believes that, including him.', [
  ['Ring him', 1, 'He laughs. You post a photo together at the next match.', 'X+5 n+1', 'He screenshots the call.', 'D2 F-2'],
  ['Turn it into a rivalry', 2, 'The next match sells out, and you play up to it.', 'X+10 F+6', 'He gets the better of you, and everybody is watching.', 'F-8 D1'],
], { when: s => s.fame >= 20 });
N('n-hacked', [3, 3], 'Player\'s account hacked', 'For six hours you appeared to be selling a cryptocurrency. Some of your followers bought it.', [
  ['Pay them back', 0, 'It is not your fault, but it is the right thing. It gets noticed.', '%-14 X+7'],
  ['Explain that it was not you', 1, 'Most people understand.', 'X-1', 'The people who lost money do not.', 'X-6 D2'],
], { when: s => s.fame >= 20 });

// The same story in two other voices: [red-top tabloid, broadsheet]. {name} is your surname.
const NEWS_VOICE = {
  'n-nightclub': ['{name} OUT FOR A DUCK... AT 3AM', 'Questions over discipline after player\'s late night'], 'n-voicenote': ['{name} BLASTS HIS OWN MATES', 'Private recording exposes dressing-room tensions'],
  'n-fixer': ['CRICKET BUNG PROBE', 'Police open inquiry into alleged corruption in Twenty20 matches'], 'n-supplement': ['WHEY TOO FAR! DRUG SCARE HITS CRICKET', 'Contaminated supplement raises doping concerns'],
  'n-oldposts': ['{name}\'S TEEN RANTS EXPOSED', 'Player faces scrutiny over historic online remarks'], 'n-coachsacked': ['BOOTED! {coach} GETS THE CHOP', '{coach} departs as county seeks new direction'],
  'n-unpaid': ['SKINT! {club} CAN\'T PAY PLAYERS', 'Financial crisis deepens at {club}'], 'n-agent': ['AGENT "PINCHED PLAYERS\' CASH"', 'Leading sports agency faces fraud allegations'],
  'n-crash': ['{name}\'S MOTOR MAKES A SPLASH', 'Sponsor\'s vehicle recovered from village pond'], 'n-exstory': ['MY NIGHTS WITH {name}', 'Former partner of cricketer speaks publicly'],
  'n-tamper': ['CHEAT STORM ROCKS CRICKET', 'Ball-tampering allegation overshadows play'], 'n-viral': ['BUTTERFINGERS {name}!', 'A dropped catch, and the cruelty of the internet'],
  'n-podcast': ['{name}: WE\'RE KNACKERED', 'Player warns of burnout in crowded calendar'], 'n-takeover': ['{club} HIT THE JACKPOT', 'Overseas investors acquire stake in {club}'],
  'n-fan': ['{name} IN BUST-UP WITH FAN', 'Player confronts spectator during play'], 'n-speeding': ['94MPH {name} FACES THE CHOP', 'Cricketer to appear in court over speeding'],
  'n-hero': ['WHAT A CATCH! {name} SAVES MAN', 'Cricketer praised after river rescue'], 'n-burglary': ['RAIDED DURING THE MATCH', 'Break-in at player\'s home during televised match'],
  'n-taxbill': ['STARS STUMPED BY TAX MAN', 'Revenue pursues sportsmen over film investment scheme'], 'n-restaurant': ['{name}\'S GRUB: OUR VERDICT', 'Restaurant review: a cricketer tries his hand at dinner'],
  'n-party': ['{name}\'S HOUSE PARTY MAYHEM', 'Residents voice anger after gathering at player\'s home'], 'n-feud': ['HANDBAGS! {name} IN WEB WAR', 'Online dispute between players draws attention'], 'n-hacked': ['{name} IN CRYPTO CON', 'Hacked account used to promote cryptocurrency'],
};

// ── ENGLAND AND FRANCHISE (placed by the engine) ────────────────────────
M('test-debut', 'any', [3, 3], 'test', 'Your Test debut', 'The call came on Sunday night. {Fam} is in the stand, and there is a new cap on your peg with your name inside it.', [
  ['Trust what got you here', 1, 'You look like you belong.', 'F+9 X+14 n+2', 'It passes in a blur. You will get another chance to do it better.', 'F-4 X+6 n+1'],
  ['Take the game on', 2, 'By the end of the day the whole country knows your name.', 'F+12 X+20 n+3', 'It is a big stage, and it shows.', 'F-7 X+6'],
], { slot: 'test' });
M('t20-debut', 'any', [3, 3], 't20i', 'England T20 debut', 'A full house under lights. You are in the side to do one job.', [
  ['Do that job', 1, 'You do exactly what they picked you for.', 'F+8 X+9 p+1', 'It moves faster than anything you have played in.', 'F-4 X+4 p+1'],
  ['Show them everything', 2, 'A debut people will remember.', 'F+11 X+14 p+2', 'You try too much, too soon.', 'F-7 X+4'],
], { slot: 't20' });
M('ashes', 'any', [3, 3], 'test', 'The Ashes decider', 'Two-all. The final Test, the final day, and it is still anyone\'s. It has come round to you.', [
  ['Stick to the plan', 1, 'You hold your nerve, and England win the Ashes.', 'F+12 X+30 n+2 £+30', 'You give it everything. Australia are a little better.', 'F-6 X+7'],
  ['Go and win it', 3, 'One of the great days. They will be showing it in fifty years.', 'F+14 X+45 n+3 £+50', 'You go for it and it does not come off. The urn goes home with them.', 'F-9 X+5 C-3'],
], { slot: 'ashes', flagWin: 'ashes' });
M('worldcup', 'any', [3, 3], 't20i', 'The World Cup final', 'Twelve balls to decide it, and you are in the middle of it.', [
  ['Stay calm, play the percentages', 1, 'You do it without a mistake. World champions.', 'F+12 X+28 n+2 £+40', 'It slips away, one ball at a time.', 'F-6 X+7'],
  ['Win it right now', 3, 'Two balls later it is over. World champions.', 'F+14 X+42 p+2 £+60', 'You go too early.', 'F-9 X+5'],
], { slot: 'worldcup', flagWin: 'worldcup' });
M('dropped', 'life', [3, 3], null, 'Left out by England', 'The selector rings on a Tuesday. They are going in a different direction.', [
  ['Ask what you need to do', 0, 'He gives you a straight answer. You write it on the wall.', 'a+2 n+2 F+4'],
  ['Go and prove him wrong', 2, 'You play the next month as if every ball is an argument.', 'F+14 X+4', 'You force it, and it gets worse.', 'F-10'],
], { slot: 'dropped' });
// ── ENGLAND REGULARS ────────────────────────────────────────────────────
M('test-morning', 'any', [3, 3], 'test', 'First morning', 'A full ground, a new ball and {opps} looking confident. The first hour will set the tone.', [
  ['Win the hour', 2, 'By the first drinks break they are on the defensive, and it is your doing.', 'F+10 X+8 C+4', 'You go looking for it too early.', 'F-7 C-3'],
  ['Get through the hour', 1, 'Nothing flashy. By lunch you are in charge.', 'F+6 C+6 n+1 X+3', 'They are better than you this morning.', 'F-5'],
], { when: s => s.caps.test > 0 });
M('test-fifth', 'any', [3, 3], 'test', 'The fifth day', 'The pitch is breaking up and {opps} think they can win from here. So does everyone in your dressing room.', [
  ['Take responsibility', 2, 'You are the difference. England win with an hour to spare.', 'F+11 X+12 n+2', 'You carry it as far as you can, and it is not quite far enough.', 'F-6 X+2'],
  ['Play the long game', 1, 'You give them nothing all day, and they crack first.', 'F+6 C+7 a+1 X+4', 'You wait for a chance that does not come.', 'F-4'],
], { when: s => s.caps.test > 0 });
M('t20i-decider', 'any', [3, 3], 't20i', 'Series decider', 'One each against {opps}, with the winter tour squad picked next week.', [
  ['Make it your match', 2, 'You settle the series and the argument about who should be in the squad.', 'F+10 X+9 p+1', 'You force it, and the match gets away.', 'F-7'],
  ['Play your role', 1, 'You do what was asked, and England win comfortably.', 'F+6 C+7 X+3', 'Your role turns out not to be enough today.', 'F-4 C-2'],
], { when: s => s.caps.t20 > 0 && s.year % 4 }); // a World Cup summer has no series
M('vice', 'life', [3, 3], null, 'Vice-captain of England', '{coach} wants you as vice-captain. It means more meetings, more questions and less time on your own game.', [
  ['Accept', 1, 'You are good at it. The younger players come to you first.', 'C+10 X+10 n+2', 'Your own game suffers, and people notice.', 'F-8 X+4'],
  ['Say no', 0, 'He understands. You go back to the nets.', 'F+5 a+1 C-2'],
], { when: s => s.intl && s.caps.test + s.caps.t20 >= 12, once: 1 });
M('workload', 'life', [3, 3], null, 'Too much cricket', 'You have hardly been home since March. The England physio offers you a fortnight off.', [
  ['Take it', 0, 'You sleep in your own bed for two weeks.', 'B+14 F-2'],
  ['Keep playing', 2, 'You find a rhythm and stay in it.', 'F+11 X+4 B-5', 'You are running on empty.', 'B-14 F-6'],
], { when: s => s.intl && s.body < 80 });

// ── FRANCHISE CRICKET ───────────────────────────────────────────────────
M('fr-final', 'any', [3, 3], 'fr', 'The franchise final', '{franchise} are in the final against {opps}, in front of the biggest crowd you have played for.', [
  ['Take it on', 2, 'You win it for them. The owner knows your name now.', 'F+11 X+10 p+2 £+40', 'You go too hard, too early.', 'F-7'],
  ['Keep it simple', 1, 'You do your job well, and {franchise} lift the trophy.', 'F+7 X+6 £+20', 'You do your job. It is not enough.', 'F-3'],
]);
M('fr-debut', 'any', [3, 3], 'fr', 'First night for {franchise}', 'New team, new shirt, and most of the dressing room met on Tuesday. They have paid good money for you.', [
  ['Show them why', 2, 'By the end of the night the crowd has a song about you.', 'F+10 X+5 p+2', 'It is a quiet drive back to the hotel.', 'F-6'],
  ['Ease into it', 1, 'A tidy start. The captain trusts you with more next time.', 'F+6 p+1', 'You never really get going.', 'F-3'],
], { once: 1 });
M('fr-bat', 'bat', [3, 3], 'fr', 'Forty off twelve', '{opps} have their best bowler, {opp}, back for the nineteenth over.', [
  ['Go after {opp}', 3, 'Three sixes in the over. It is on every phone in the country by midnight.', 'F+13 p+2 X+9 £+15', 'He has bowled that over many times before.', 'F-6'],
  ['Get through him, target the last', 1, 'You take eight off him and thirty-two off the other one.', 'F+8 p+1 X+4', 'Too many left for the last over.', 'F-4', { good: [44, 62] }],
]);
M('fr-bowl', 'bowl', [3, 3], 'fr', 'Short boundary', '{opp} is hitting everything to the short side, and the captain has given you the next over.', [
  ['Bowl wide and make him reach', 1, 'He drags one to the man on the long side.', 'F+7 p+2 X+3', 'He reaches it.', 'F-5'],
  ['Go straight at the stumps', 2, 'Middle stump, gone. You run most of the way to the boundary.', 'F+10 n+1 X+5', 'It disappears over the short side, twice.', 'F-7'],
]);
M('fr-learn', 'life', [3, 3], null, 'The best in the world', 'One of the greatest players in the world is in the {franchise} squad, and has the locker next to yours.', [
  ['Ask for a net together', 1, 'You learn more in an hour than you did all winter.', 'p+3 n+2 F+4', 'You spend the hour trying to impress and learn nothing.', 'F-3 p+1'],
  ['Watch from a distance', 0, 'You notice how little fuss there is before a big match.', 'n+2 p+1'],
], { when: s => s.fr, during: 'fr', once: 1 });
M('fr-extra', 'life', [3, 3], null, 'Stay another fortnight', '{franchise} want you for some sponsor games. {coach} wants you back.', [
  ['Stay for the money', 0, 'Easy money, tired legs, and a short phone call from {coach}.', '£+60 C-9 B-6 p+1'],
  ['Fly home', 0, 'You are at training the next morning. {coach} appreciates it.', 'C+7 F+2'],
], { when: s => s.fr, during: 'fr' });

// ── BETWEEN SEASONS ─────────────────────────────────────────────────────
// One of these comes up after most seasons. The last option is always free.
// n name · art picture · c cost in thousands, or [share of a year's pay, minimum] · l what it does ·
// t what happens · fx effects · set changes that last · roll [chance it works, bad text, bad effects]
const CAREER_OFFSEASON = [
  { id: 'home', q: 'Where do you want to live?', x: 'You have been renting a room since you turned pro.', when: s => !s.own.home && s.money >= 110, pri: 1, every: 4, o: [
    { n: 'City flat', art: 'flat', c: 110, l: 'Close to everything. A little more rest', t: 'You can hear the trams, and you like it.', fx: 'X+3', set: { home: 'flat' } },
    { n: 'Country cottage', art: 'cottage', c: 150, l: 'Quiet. Much better rest', t: 'You sleep like you did when you were ten.', fx: 'F+3', set: { home: 'cottage' } },
    { n: 'Smart townhouse', art: 'town', c: 240, l: 'More fame, a little more rest', t: 'A magazine photographs the kitchen.', fx: 'X+8', set: { home: 'town' } },
    { n: 'Keep renting', art: 'box', c: 0, l: 'Save your money', t: 'The landlord puts the rent up.', fx: '' } ] },
  { id: 'home2', q: 'Time for somewhere bigger?', x: 'Selling your old place is included in these prices.', when: s => s.own.home && !['manor', 'pent', 'farm'].includes(s.own.home.k) && s.money >= 550, pri: 1, every: 3, o: [
    { n: 'Country manor', art: 'manor', c: 800, l: 'The best rest money can buy', t: 'It has a room that nobody can explain.', fx: 'F+4', set: { home: 'manor' } },
    { n: 'Glass penthouse', art: 'pent', c: 700, l: 'Big fame, better rest', t: 'You can see the ground from the bath.', fx: 'X+14', set: { home: 'pent' } },
    { n: 'Farm with nets in the barn', art: 'farm', c: 650, l: 'Winter training works a third better', t: 'The sheep watch you train. They are hard to impress.', fx: 'n+1', set: { home: 'farm', nets: 1 } },
    { n: 'Stay where you are', art: 'home', c: 0, l: 'You like it here', t: 'You repaint the hall instead.', fx: 'F+2' } ] },
  { id: 'corner', q: 'Who do you want in your corner?', x: 'They work with you for one year.', when: s => s.money >= 3, every: 2, o: [
    { n: 'Private coach', art: 'whistle', c: [.28, 3], l: 'You improve faster all year', t: 'She films everything and misses nothing.', fx: '', set: { help: 'coach' } },
    { n: 'Personal physio', art: 'physio', c: [.18, 3], l: 'You tire less and get hurt less', t: 'He finds three muscles you did not know about.', fx: 'B+6', set: { help: 'physio' } },
    { n: 'Sports psychologist', art: 'mind', c: [.14, 2], l: 'Bad news and bad form hurt half as much', t: 'You talk for an hour and feel lighter.', fx: 'n+1', set: { help: 'mind' } },
    { n: 'Nobody', art: 'nothing', c: 0, l: 'Do it your own way', t: 'You have got this far.', fx: '' } ] },
  { id: 'media1', q: 'Somebody wants to film you', x: 'The offers all want an answer this week.', when: s => s.team.tier === 3 && s.fame >= 6, every: 4, o: [
    { n: 'A documentary', art: 'film', c: 0, l: 'Big fame and more headlines', t: 'They follow you everywhere, including the dentist.', fx: 'X+14 %+15', set: { social: 2 } },
    { n: 'Your own podcast', art: 'mic', c: 0, l: 'Steady fame, some money', t: 'Two people talking about cricket. It does well.', fx: 'X+7 %+10', set: { social: 1 } },
    { n: 'Short daily videos', art: 'phone', c: 0, l: 'Fast fame. Eats into your form', t: 'Your warm-up dance has been watched nine million times.', fx: 'X+12 F-4', set: { social: 2 } },
    { n: 'Stay private', art: 'lock', c: 0, l: 'Fewer headlines, better form', t: 'You turn your phone off and go for a walk.', fx: 'F+5', set: { social: 0 } } ] },
  { id: 'media2', q: 'Who should run your accounts?', x: 'You have not replied to a message since June.', when: s => s.team.tier === 3 && s.fame >= 12, every: 5, o: [
    { n: 'A proper agency', art: 'phone', c: [.12, 4], l: 'More followers, bigger sponsors', t: 'You now have a content calendar.', fx: 'X+8', set: { help: 'media', social: 1 } },
    { n: 'Your cousin', art: 'film', c: 1, l: 'Cheap. Could go either way', t: 'Your cousin turns out to be a genius.', fx: 'X+14', set: { social: 2 }, roll: [.5, 'Your cousin posts your address.', 'X-4 D2'] },
    { n: 'You, late at night', art: 'phone', c: 0, l: 'More fame, less sleep', t: 'People love how honest you are.', fx: 'X+8 B-6', set: { social: 2 } },
    { n: 'Nobody', art: 'lock', c: 0, l: 'Let it go quiet', t: 'Nobody notices for a month. It is lovely.', fx: 'F+4 X-3', set: { social: 0 } } ] },
  { id: 'cover', q: 'Pick your magazine cover', x: '{agent} can only get you out of training for one of these.', when: s => s.team.tier === 3 && s.fame >= 22, every: 6, o: [
    { n: 'Fashion', art: 'magazine', c: 0, l: 'Most fame. The dressing room will mention it', t: 'You wear a cape. It is on the dressing-room wall by noon.', fx: 'X+15 C-4 %+12' },
    { n: 'Fitness', art: 'dumbbell', c: 0, l: 'Some fame, and you get fitter', t: 'Six weeks of chicken and rice, for one photo.', fx: 'X+7 B+8 %+6' },
    { n: 'Cricket', art: 'bat', c: 0, l: 'The coach will like it', t: 'Eight pages on your grip. {coach} has underlined some of it.', fx: 'X+4 C+7' },
    { n: 'None of them', art: 'nothing', c: 0, l: 'Get back to work', t: 'You go to training.', fx: 'a+1 C+2' } ] },
  { id: 'treat', q: 'Treat yourself?', x: 'It has been a long year, and you walk past the showroom every day.', when: s => !s.own.car && s.money >= 45, every: 4, o: [
    { n: 'Sports car', art: 'sports', c: 85, l: 'Fame, and a great first week', t: 'You cannot fit your kit bag in it.', fx: 'X+8 Z1', set: { car: 1 } },
    { n: 'Old classic', art: 'classic', c: 45, l: 'It makes you happy when it starts', t: 'It starts about half the time.', fx: 'F+5 X+3', set: { car: 1 } },
    { n: 'Camper van', art: 'camper', c: 50, l: 'Weekends away. Better rest', t: 'You park by the sea and hear nothing about cricket for two days.', fx: 'B+10 F+4', set: { car: 1 } },
    { n: 'Walk past', art: 'nothing', c: 0, l: 'Your old car still works', t: 'It has a new noise, but it works.', fx: '' } ] },
  { id: 'holiday', q: 'Two weeks off. Where to?', x: 'The season is over and nobody needs you until November.', when: s => s.money >= 2, every: 3, o: [
    { n: 'A beach', art: 'beach', c: [.03, 1], l: 'Rest', t: 'You read two books and bowl at nobody.', fx: 'B+13 F+2' },
    { n: 'Skiing', art: 'mountain', c: [.05, 2], l: 'A real lift, if you stay upright', t: 'You are a natural.', fx: 'Z2 B+4', roll: [.65, 'You are not a natural. It is your wrist.', 'B-18'] },
    { n: 'Training camp in the sun', art: 'whistle', c: [.06, 2], l: 'You come back better', t: 'Everyone else is in the pool. You are in the nets.', fx: 'a+2 p+2 B-3' },
    { n: 'Stay at home', art: 'home', c: 0, l: 'Time with family and friends', t: 'You see everyone you have missed since April.', fx: 'F+4' } ] },
  { id: 'money', q: 'What should your money do?', x: '{agent} says it should not just sit there.', when: s => s.money >= 150, every: 3, o: [
    { n: 'Buy flats to rent', art: 'flats', c: 300, l: 'Pays you £28k every year', t: 'You are a landlord. You buy a big ring of keys.', fx: '', set: { rental: 1 }, not: 'rental' },
    { n: 'Open a coffee shop', art: 'coffee', c: 90, l: 'Could double. Could close', t: 'There is a queue every morning. You sell it for double.', fx: '£+180', roll: [.5, 'It closes by spring. You still like the logo.', 'F-2'] },
    { n: 'Back a friend\'s app', art: 'rocket', c: 60, l: 'Long shot, huge if it works', t: 'A big company buys it. You buy your friend dinner.', fx: '£+420', roll: [.2, 'The app is a map of benches. It does not catch on.', 'F-2'] },
    { n: 'Buy into a franchise', art: 'crown', c: 2000, l: 'Pays you £190k every year', t: 'You have a seat in the owners\' box and an opinion on the kit.', fx: 'X+10', set: { stake: 1 }, not: 'stake' },
    { n: 'Leave it in the bank', art: 'bank', c: 0, l: 'Safe and dull', t: 'The bank sends you a pen.', fx: '%+3' } ] },
  { id: 'kit', q: 'Whose name goes on your kit?', x: 'Two makers want you, and a third would be a favour.', when: s => s.team.tier === 3, every: 5, o: [
    { n: 'The big brand', art: 'cheque', c: 0, l: 'Best money. Takes getting used to', t: 'Your face is on a bus.', fx: '%+30 F-3 X+4' },
    { n: 'The one you like', art: 'bat', c: 0, l: 'Less money, better form', t: 'It feels like the one you had at fifteen.', fx: '%+10 F+7' },
    { n: 'A local workshop', art: 'tools', c: 0, l: 'No money. Made for you by hand', t: 'He has made it exactly how you asked. You get better with it every week.', fx: 'a+2 n+1 F+3' } ] },
  { id: 'family', q: 'Do something for {fam}', x: '{Fam} drove you to every match for ten years and has never asked for anything.', when: s => !s.own.famhome && s.money >= 60, every: 5, o: [
    { n: 'Buy them a house', art: 'cottage', c: 240, l: 'You start every season in better form', t: 'There are tears. Some of them are yours.', fx: 'Z2 X+3', set: { famhome: 1 } },
    { n: 'A trip round the world', art: 'plane', c: 40, l: 'A real lift', t: 'You get a postcard from every ground in Australia.', fx: 'Z2' },
    { n: 'A season ticket', art: 'ticket', c: 1, l: 'Someone to look for in the crowd', t: 'Same seat, every match, same sandwiches.', fx: 'F+5 n+1' },
    { n: 'Say thank you', art: 'heart', c: 0, l: 'Free, and overdue', t: 'It means more than you expected.', fx: 'F+3' } ] },
  { id: 'give', q: 'Give something back?', x: 'Your old school has written to you. Its cricket pitch is now a car park.', when: s => s.team.tier === 3 && s.money >= 40, every: 6, o: [
    { n: 'Start a charity', art: 'heart', c: 400, l: 'Costs a lot. Helps a lot of people', t: 'Two thousand children get a bat in the first year.', fx: 'X+24', set: { charity: 1 }, not: 'charity' },
    { n: 'Pay for a new pitch', art: 'stumps', c: 60, l: 'Fame and a good feeling', t: 'You bowl the first ball. A nine-year-old hits it for four.', fx: 'X+9 F+4' },
    { n: 'Coach there on Fridays', art: 'whistle', c: 0, l: 'Costs time, not money', t: 'You explain your own technique out loud, and understand it for the first time.', fx: 'n+2 B-3 X+3' },
    { n: 'Not this year', art: 'nothing', c: 0, l: 'You are busy', t: 'You send them a signed bat.', fx: '' } ] },
];

if (typeof module !== 'undefined') module.exports = { CAREER_MOMENTS, NEWS_VOICE, CAREER_OFFSEASON };
