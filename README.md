# The Great Gobble Escape

[![make.fun — Make the best turkey escape game](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
![Live rank](https://make.fun/badge/turkey-run-game-01/helloESA/great-gobble-escape/rank.svg)
![Live reward](https://make.fun/badge/turkey-run-game-01/helloESA/great-gobble-escape/reward.svg)

An original turkey escape game for make.fun's **Make the best turkey escape game**
bounty — [the bounty page](https://make.fun/bounty/turkey-run-game-01)
(turkey-run-game-01). Wattle the turkey bolts from the farmhouse on
Thanksgiving morning. Farmer Silas wants his dinner back.

Run from the farmyard, through the barnyard, into the kitchen itself — jump the
fences and ovens, duck the flying carving knives, dive into the hay to break the
farmer's line of sight, grab corn to keep your legs, and reach the woods gate at
1,100 metres to escape. Three lives; the farmer learns to lunge in the kitchen.

- **Move:** the turkey runs on its own; you steer the escape.
- **Jump:** Space / W / ArrowUp / click — **Duck & hide:** S / ArrowDown (hold it in tall hay to vanish)
- **Pause:** P — **Mute:** M — **Restart:** R on the end screens

Everything is drawn and sounded by the game's own code (canvas art, WebAudio
effects) — no assets, no network, plain static files under `game/`.

Play locally: `node serve.ts`, then open http://localhost:8080.
Hand it in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
