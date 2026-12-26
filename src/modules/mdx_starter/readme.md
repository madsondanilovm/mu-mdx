# mdx_starter

The client half of the starter kit: a new account's first character gets one basic excellent +0 kit of its class.
The rules, the pieces and the delivery to the vault are the server's: `openmu/plugins/GameLogic/MdxStarter/`
([openmu/readme.md](../../../openmu/readme.md)).

## Public API
- `starter`: the observable state (`open`, `family`, `result`, `busy`).
- `KIT_POTIONS`: the potions everybody gets with the kit.
- `closeWelcome()`: closes the window `md_welcome` and shows the kit.
- `KITS`, `kitParts(family)`: the pieces by class family, and the parts the player picks an option for.
- `claimKit(picks)`: asks for the kit; one excellent option (1-6) per part.

## How it works
- On entering the world it asks `state`; while the account's kit is waiting, the window `md_welcome` (language, levels,
  class change, gear, Discord) opens, and `md_starter` once it is closed. Closed
  without choosing, it comes back at the next entry, or from the guide's first page.
- `starter.test.ts` reads the plugin and fails when the two lists of pieces differ.
