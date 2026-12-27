# mdx_arena

The client half of the PvP city: the way in, the month's ranking and the news of the fights. The rules are the server's
(`openmu/plugins/GameLogic/MdxArena/`), the place is `versions/shared/maps/stadium/city.ts`.

## Public API
- `arena`: the observable state (the ranking, one's own place, last month's champion, how many are in the city).
- `enterArena()`: takes the hero to the city. `loadRanking()`: asks for the ranking, once a second at most.
- `TIERS`, `tierOf(points)`: the leagues, named after MU's jewels. `ARENA_WINDOW`: the ranking's window.

## How it works
- A kill on the sand moves points as in chess (`ArenaScore.cs`): one starts with 1000, a stronger rival is worth more, the
  loser gives half. A streak adds up to 10, ending one of five or more adds 10.
- The same rival is worth all, half, a quarter and then nothing within 30 minutes. One account, one party and game masters do
  not count.
- A new ranking starts each month, Brazil's time; the last one names its champion.

## Tests
- `arena.test.ts`: what the client takes in, and the start the server gives.
