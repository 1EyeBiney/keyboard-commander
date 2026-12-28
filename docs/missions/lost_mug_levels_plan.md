# The Lost Mug: Levels 4 and 5

**Status: approved by Brian on 28 December 2026 ("yes to both new levels, render and wire"). Built and recorded in v3.216.0, waiting for his ear.**

## How time works on both levels
- The mug has been unplugged, so it is cooling. It starts at 57 degrees. The time runs out at 20 degrees.
- The clock is something you hear. As it cools, the mug sings a little slower and lower, its steam thins out, and it calls its temperature three times. The calls come from where the mug is, so they also help you find it.
- The clock stops while the screen reader is reading, and while the game is paused.
- Nobody loses. When the time is up, the mug stops shivering, its heater comes back on, and you get a hint and find it without a clock. The round counts as a miss.
- Rounds start with about 60 seconds and go down to about 25 as the player improves. These numbers are guesses until somebody plays it.
- Every right answer makes the next round harder until the first miss, as in The Left Turn.
- The results give the quickest find, and the best one so far on that profile.

## Level 4, Going Cold
Turn and walk to the mug before it gets cold. Nothing else makes a noise.

## Level 5, The Teapot
- The same clock, and a teapot hums nearby. It has the voice of mug A.
- Picking up the teapot is not a miss, but it chats, and the mug loses 5 degrees.
- In the hardest rounds the mug is on a tea trolley that rolls slowly, with a squeaky wheel, so it doesn't stay where you first heard it.

## Lines to record
Mug (River, Eleven v4):
1. [shivering] Fifty degrees.
2. [shivering] Forty degrees. Brr.
3. [shivering] Thirty degrees! Hurry, please!
4. [teeth chattering] I'm cold. [sighs] Oh, there goes my heater. Take your time.
5. [happy] Forty-nine degrees! Perfect!
6. [relieved] Oh, thank you. I was nearly iced coffee.

Teapot (Nadia, Eleven v4):
1. [warmly] Hello, dear. I'm a teapot.
2. [laughs] Still the teapot, dear.
3. [sighs] The mug is over there, dear. It always is.

Sounds: a squeaky trolley (4 seconds, two tries). The teapot's hum is mug A's clip, already recorded.

# Round 2, after Brian's test

**Status: approved ("yes to both"), built and recorded in v3.217.0, 28 December 2026, waiting for his ear.** Brian almost always got the mug in 11 seconds or less.

## The clock, both levels
- Round 1 gives 30 seconds on Level 4, and 45 on Level 5, which has two things to pick up.
- Found with more than a third of the clock left: the next clock is 20 percent shorter. Found in time, but slower: it stays. Time up: it is 30 percent longer.
- Never under 8 seconds on Level 4 or 14 on Level 5, and never over 90. Every run starts again at round 1's clock.
- Distance and trolley speed still climb with right answers, separately from the clock.
- Under 20 seconds the mug only calls out at 30 degrees, because three calls would cover most of the round.

## Level 4
The mug is on the trolley from round 1. It starts slower than now, and speeds up to a little faster than now.

## Level 5
- Pick up both, in the order given before the round: "Mug first, then the teapot," or the other way around.
- The order is mixed, and never the same more than twice in a row. Strict turns could be learned without listening.
- What you picked up goes quiet, so the other one is left. Picking the wrong one first costs 5 degrees and isn't a miss.
- The mug moves and the teapot stands still.

## Pay, for now in Data Blocks
- Finishing pays 20 and right answers up to 15, as today.
- New: a speed bonus from the average time for each pickup. 15 seconds or less pays 5, 12 or less pays 10, 9 or less pays 15. A round where the time ran out counts its whole clock, and at least 20 seconds for each pickup.
- It is one small table in kc_economy.js, so a new currency for part 3 can replace it later.

## Lines to record
Mug (River, Eleven v4):
1. [whispers] Not me yet! The teapot goes first.
2. [happy] Got us both! And I'm still warm.

Teapot (Nadia, Eleven v4):
1. [gently] Not yet, dear. The mug goes first.
2. [warmly] Oh, lovely. Thank you, dear.
3. [happy] There we are, dear. Both of us.
