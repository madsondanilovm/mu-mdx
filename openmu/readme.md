# openmu

Our plugins for OpenMU. We do not ship or fork OpenMU: the installer runs OpenMU the OpenMU way (its
repository at a release tag, its `deploy/all-in-one` compose, the official `munique/openmu` image),
and this folder adds one thin layer on top.

## What is here

```
plugins/            MuPlugins.csproj: one DLL with every plugin, compiled against the image's own assemblies
  StartupHook.cs    loads the DLL before OpenMU starts (DOTNET_STARTUP_HOOKS), so its plugin discovery finds it
  GameLogic/        marketplace escrow: token check, item and Zen moves (EscrowToken, MarketplaceEscrowAction);
                    Modules/IModulePacketPlugIn and Views/Modules/IModulePacketViewPlugIn (module packets);
                    LoginTokens/: the token table, issue and token login, the upkeep task; Views/LoginTokens;
                    MdxResetGuard: `/reset` and the reset NPC, with our PK check (rules: sql/mdx_reset.sql);
                    MdxGmFenrirCommand: `/fenrir`, a golden Horn of Fenrir for a game master;
                    MdxShop/MdxCoinsCommand: `/coins name amount`, MD Coins from a game master;
                    PvpSquare/: the square in Lorencia where a kill gives no PK (MU_PVP_SQUARE)
  GameServer/       packet group 0xE7: the group handler, the escrow request handler, the result view,
                    the login token handlers (03, 05) and view (04);
                    the module packet 0xE8: ModulePacketHandlerPlugIn and ModulePacketViewPlugIn
sql/                one-time changes to OpenMU's configuration, run by hand (crywolf_warp.sql); mdx_gm_sets.sql adds the
                    game masters' second sets (7-11/100 Infernal, 7-11/101 Pesadelo)
Dockerfile          FROM the OpenMU image, + plugins/ in /app/plugins, + the startup hook
appsettings.Production.json   adds a compact JSON log (logs/events-*.jsonl) that ops/server reads
```

## How it works

- OpenMU's `PlugInManager` registers every `[PlugIn]` type in the loaded assemblies. The startup hook
  loads our DLL first, so our plugins register like built-in ones and show in the admin panel
  (Packet Handlers: "Marketplace Group Handler", "Marketplace Escrow Request Handler", "Module Packet
  Handler", "Login Token Request Handler", "Token Login Handler"; view plugins: "Marketplace Escrow
  Result", "Module Packet", "Login Token"; periodic task: "Login Token Upkeep").
- OpenMU's own external-assembly option (`ExternalAssemblyName`) loads `plugins\<name>`, a relative
  Windows path, and fails in the Linux image; the startup hook avoids it.
- A plugin outside OpenMU sees only public types. `MarketplaceGroupHandler` repeats the few lines of
  OpenMU's internal `GroupPacketHandlerPlugIn`; the result view reads the internal
  `RemotePlayer.Connection` once by reflection and fails loudly if OpenMU renames it.

Marketplace escrow: the client sends a token the marketplace service signed (`C1 len E7 01 <token>`).
The plugin checks signature, expiry, account and character, then moves an item between the bag and
an escrow box (an `ItemStorage` owned by nobody), or pays out the Zen waiting in a box. It answers
`C1 len E7 02 op status listingId boxId amount itemLen item`. Config: `MARKETPLACE_ESCROW_SECRET`, the
same value the marketplace service has; without it every token is refused.

Module packets (phase 4 of [docs/module_streaming.md](../docs/module_streaming.md)): a client module's
packets travel inside one code, `0xE8`, in both directions: `C1 len E8 idLength id payload`, or C2
(two length bytes) when the frame does not fit 255 bytes, the client's `src/modules/_api/packetWire.ts`.

- `ModulePacketHandlerPlugIn` (a packet handler for 0xE8, no encryption expected) drops every frame
  until the player's character is in the world (the login and character screens, a disconnect; a
  trade, a dialog or death still count as in the world), then reads the module id
  and hands the payload to the `IModulePacketPlugIn` whose `Key` is that id, found with
  `PlugInManager.GetStrategy` the way OpenMU finds chat commands. `IModulePacketPlugIn` is a plugin
  point (`IStrategyPlugIn<string>`): a module's server half is a `[PlugIn]` class implementing it, with
  `HandlePacketAsync(player, payload)`. A frame for an id with no plugin (or a malformed one) is
  dropped; each such id is logged once (the first 64). No module ships yet, so nothing is registered
  and every frame is dropped.
- `ModulePacketViewPlugIn` (`IModulePacketViewPlugIn`) sends one player a module's frame:
  `player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(id, payload))`.
  It refuses an id that is not a module id and a frame over 65535 bytes, and writes C1 or C2 by the
  same rule as the client. Like the escrow result view, it reads `RemotePlayer.Connection` by
  reflection.
- Nothing to switch: the handler and the view are in the DLL every installed server runs, and the
  client's router is in every client; with no module plugin they do nothing.

Login tokens (phase 6 of [docs/module_streaming.md](../docs/module_streaming.md), the wire there): the
web client's saved login, so no password is kept in a browser.

- `LoginTokenStore`: the table `mu_plugins.login_token` in OpenMU's database (our own schema),
  through OpenMU's admin connection as OpenMU reads it (`ConnectionSettings.xml`, `DB_HOST`,
  `DB_ADMIN_PW`) and OpenMU's own Npgsql. A row is a token's SHA-256, the account id, the issue time
  and a SHA-256 of the account's password hash at issue: the token itself is never stored, and a
  password change voids every token of the account. 30 days, at most 10 per account. Backups: the
  table is in the database `mu backup` dumps (`openmu.dump`).
- `LoginTokenAction`: E7 03 issues a token at the character list (once per connection); E7 05 logs in
  with one, step for step as OpenMU's `LoginAction` (v0.9.10), then replaces it and sends the new one
  (E7 04) behind the login result. `LoginAction` holds the state machine's lock across the login
  server call through a context whose `Allowed` setter is internal; the plugin checks the transition
  first, makes it last, and logs the account off the login server if it then fails.
- `LoginTokenUpkeepPlugIn` (a periodic task): creates the table at start when it is missing and
  drops expired tokens hourly. The store creates it on first use too.
- The client offers tokens only on a world whose `server.json` says `loginTokens: true`; the
  installer writes that, since this DLL is in every image it builds.

Bots (`GameLogic/MdxBots/`, `MU_BOTS=on`): sixty characters on the first game server, driven by OpenMU's
own bot code (`BotPlayer`: hunting, looting, shopping), whose own feature stays off because it would spread
them over all game servers.

- `BotRoster` says who they are: ten newbies who stay on the starting maps (they level at a twentieth of the
  rate and stop at 60), fifteen veterans on the hard maps and thirty-five who only level: average gear at
  first, then OpenMU's own upgrades and wings as they grow, harder maps with their level, and they leave a
  spot to a player 20 levels below them.
- `BotCreator` makes the accounts `bot0001`..`bot0012` once, flagged `IsBot`; the website leaves them out.
  New bots go at the end of the list, five to an account.
- `MdxBotsPlugIn` runs their life each second. They never speak and never attack first; who attacks one is
  hit back by OpenMU's own self defense and revenge plug-ins, and hitting back never makes a bot an outlaw. Only newbies stay in Lorencia and Noria.
- `BotInternals` is the list of OpenMU's internal members we use, looked up by reflection: a renamed one
  stops the bots with an error in the log, not the server.

MD Shop (`GameLogic/MdxShop/`, client half `src/modules/mdx_shop`): items for MD Coins, over module packets.
Coins come from Master Resets only, never from money: `ExchangeAsync` gives `MasterCoins` (1000) each, or what the owner set
in the shop (`mu_plugins.shop_setting`), to the account. The first prices are made for that rate.

- `ShopCatalogue` builds the list from the game's item table: everything but what needs level 380 or more, and the third wings.
  The ten class quest items (five a day) and the spells (one a day) are free. The owner changes price,
  daily limit, tag and whether a thing is for sale in the shop itself; that is kept in `mu_plugins.shop_price`.
- `ShopStore` keeps the books in `mu_plugins`: `coin_wallet` and `coin_log` (every coin that moves has a
  line), `shop_purchase`, `vip`, `pix_order`. Coins are taken first; what does not fit into the bag waits in
  "Minhas compras". Days are Brazilian ones. Rented items are taken back from the bag when their days are over.
- `BitFlow` makes the Pix charges and asks how they stand every few seconds; there is no webhook, so nobody
  can claim a payment. The keys come from `mu bitflow`. Off for now: nothing is sold for money until `SellsCoins` in `MdxShopPlugIn` says so.
- `ShopBuild` is how a buyer orders gear: a level from +0 to +13 (jewelry its highest), luck and up to two options (excellent, or a
  second or third wing's own). A level costs `LevelPrice`, luck and an option `OptionPrice`, for every piece until the owner changes it. The first prices
  are in `FirstPrices`; the owner sets five for each item in the shop: the piece, each level, luck, each option, and what
  it costs in Master Resets (0 is not at all, -1 MD Coins is not for coins). Gear that can be excellent goes for Master
  Resets by the option, on their own page; anything else is bought for them like for coins (`pay: "mr"`).
- Good gear asks for Master Resets done, whatever pays: `Needs` in `ShopCatalogue` (an excellent piece 1 to 3 by `TierOf`, +10 and up
  one less, second wings 1 to 3). An option costs as many as the piece's tier.
- `ZenPacks`: zen for coins, straight into the bag (`HandOverAsync`); what the bag cannot count waits in "Minhas compras".
- `Expansions` are the two boxes of `sql/mdx_vaults.sql`: 14/162 one more inventory sheet, 14/163 one more vault.
- VIP adds 0.5 to `BonusExperienceRate`: 50% more experience.
- `MdxOwner`: the account with the game master character `MU_OWNER` (default `MD`) pays nothing and sets prices.

Resets have no end (`sql/mdx_reset.sql`, 10 million zen each). A character has 120000 points at most (`MdxStatLimitPlugIn`):
from there `MdxResets` leaves them where they are and a reset only counts.

Master Reset (`GameLogic/MdxMaster/`, client half `src/modules/mdx_master`): every 50 resets are worth one, for a
billion zen and the way back to level 1; the resets go on counting and the points stay (`/masterreset` twice, or the MD Shop's page).
They add up per character and buy equipment there: one per option, three options at most, luck being one; third wings
cost ten. Those are the first prices, the owner sets each item's in the MD Shop. Pieces come at the highest level their item has, +15 at most. The constants are at the top of `MasterResetPlugIn`.

- `MasterPowerPlugIn`: each one done, spent or not, is 1% more damage, health and shield for good, 50% at most.
- `Rewards`: the MD Shop's weapons, armors and jewelry that can be excellent (so nothing that needs level 380), whether
  or not they are for sale there, plus the third wings.
- `mu_plugins.master_reset` keeps `done` and `available`; `pending` marks one under way, settled at the next question by
  whether the character was saved at a low level. `master_reward` has a line for each item handed over; a failed one is refunded.

Online reward (`GameLogic/Rewards/`, client half `src/modules/mdx_rewards`): each full hour in the world a Jewel of Bless and
`HourCoins` MD Coins, ten hours in a week a feather. The server counts the time from the client's pulses.

Item use (`GameServer/MessageHandler/MdxConsumeItemHandler.cs`): OpenMU refuses potions and scrolls in any player state but
"entered world", so a dialog the server still thought open, or an unanswered invitation, kept a player from drinking. Ours closes
the dialog first, lets the invitation wait, gives life, mana and shield potions a pause each instead of one for all, and logs the state when a use is still refused (a trade).

PvP city (`GameLogic/MdxArena/`, `sql/mdx_arena.sql`): the coliseum of the Arena's map, with safe stands and a ranking each month
(`mu_plugins.arena_score`; `src/modules/mdx_arena/readme.md` has its rules). A kill on its sand gives no PK (`PvpSquarePlugIn`), and
the fallen wakes up in the stands: `ArenaPlugIn` cancels OpenMU's own respawn through `Player._respawnAfterDeathCts`.

Event rewards (`GameLogic/MdxEvents/`): OpenMU gave Devil Square no items and its best zen to who killed least, Chaos Castle one
jewel on the floor and Blood Castle one Chaos, all next to nothing where a reset costs 10 million zen.

- `EventPrizes` has all of it by the event's level and the place: jewels and zen, a chance of a feather in Blood Castle, no equipment.
- `MdxEventRewardsPlugIn` looks each second for a game which has ended and pays who is alive on its map, once, into the bag, or
  at one's feet when that is full. Devil Square and Chaos Castle go by kills, Blood Castle needs the weapon brought back.
  OpenMU's own rewards stay as they are. It reads `Winner` and `_gameStates` by reflection; a renamed one is an error in the log.
- Blood Castle got stuck when the gate was shot before the bridge was open, for OpenMU counts it only afterwards: the plug-in counts it then.

PvP balance (`GameLogic/MdxPvp/`, `sql/mdx_pvp.sql`, `sql/mdx_support.sql`, `tools/balance/pvp.py`): OpenMU's formulas grow apart with the
points many resets give (a Soul Master took a tenth of a Blade Knight's blow and won five to one).

- `MdxFightPotions`: for ten seconds after a blow between players, life potions give both of them half (15% for the large one).
  `pvp.py --check` fails when a build of vitality could outdrink an attacker.
- `MdxPvpBalancePlugIn` adds, from the character's own stats, only to what counts between players: attack and defense
  rate, PvP defense, PvP damage, and to the shield. Hunting is untouched but for the larger shield.
  The damage goes by the stats a class fights with, so a build of all energy is a support and no fighter.
- `MdxPvpGuardPlugIn` paces what one player takes from another in a second and gives each class its part: a fighter in reach
  brings a caster or an archer down fast and stands their blows longer; a raised shield (the Defense skill) all but stops them.
- `mdx_shield.sql` makes the 380 helm's "SD auto recovery +20" 20 points: OpenMU has twenty times the whole shield every three seconds.
- `mdx_pvp.sql` makes the class buffs last thirty minutes; `mdx_support.sql` spreads each buff over the caster's energy up
  to a build of all energy, where the first resets used to fill it.
- `MdxPvpGuardPlugIn`: from one attacker a player loses a tenth of shield and health a second at most.
- `MdxShieldPotions`: 0.5 to 1% of the shield a potion. OpenMU's large one filled it whole, twice a second.
- `pvp.py --check` says whether the classes are even and no fight is over in less than nine seconds; `--fit` finds the damage.
- `MdxWideStatsPlugIn` (`GameServer/RemoteView/Character`) sends health, shield, mana and AG in 32 bits: over 65535 they wrapped.

Vaults (`GameLogic/MdxVault/`, `GameServer/RemoteView/Vault/`, client half `src/modules/mdx_vaults`): fifty for an
account at most, all of 240 squares. `/bau` says how many it has, `/bau 3` chooses the third: it is the one every vault keeper opens until the player leaves the game (`Vaults.ChooseAsync`).

- The first is OpenMU's own. The others are item storages like it, by account and number in `mu_plugins.vault`;
  `vault_count` has how many were bought. A vault item (14/163) used from the bag adds one.
- The inventory item (14/162) adds a sheet of 32 squares, four at most, without leaving the game.
- `GmSkins` is the game masters' painted gear (`sql/mdx_gm_skins.sql`): `MastersOf` names who has it, all fifty vaults with
  it, and each vault is given its skin the first time it is opened (`vault_gift`). It is not for sale and never drops.

Stat limit (`GameLogic/MdxStatLimitPlugIn.cs`, client `src/modules/hero/statLimit.ts`): 32000 points a stat for players, what
is over goes back to the free points. Not OpenMU's own maximum, which would cut the game masters' when they are saved.

Arena (`sql/mdx_arena.sql`, client `versions/shared/maps/stadium/arena.ts`): the fenced fields are open and hold sixteen
hunting groups, the way in is a safe zone, and one wakes up there (two of its three spawn gates stood in a wall).

Hunting groups (`sql/mdx_hunt_spots.sql`, from `tools/place_hunt_spots.py` and `tools/generateMdxHuntSpots.ts`): seven
monsters in each 5 x 5 all over every hunting map, back in the same place after four seconds. They replace the monsters
OpenMU spreads over areas of half a map, kept in `mu_plugins.replaced_spawns`.

Items do not wear out (`sql/mdx_no_wear.sql`); `MdxNoWearPlugIn` mends for free what already had.

Potions (`sql/mdx_potions.sql`): Lorencia's seller has a stack of 250 of large healing, large mana, antidote and large shield.

Speed (`sql/mdx_speed.sql`): attack and magic speed end at 65535 and not at 200. The client shows what is past 200 slowly
(`haste` in `src/controllers/anim/playSpeed.ts`), and `tools/balance/pvp.py` counts it.

Starter kit (`GameLogic/MdxStarter/`, client half `src/modules/mdx_starter`): one basic excellent +0 kit of the
character's class for each new account, straight into its vault. `Kits` at the top of `StarterKitPlugIn` lists the pieces;
every one has the single excellent option the player picked, no luck and no additional option.

- A new account is one whose characters are all level 10 or less, without a reset, when one of them enters the
  world: it then gets a row in `mu_plugins.starter_kit`, and the kit waits there until it is taken, at any level.
- `Potions`: with every kit, 250 large life and 250 large mana potions, since a new character has no zen for the seller's packs.
- The row is marked claimed before the items are made, and freed again when they do not fit or cannot be saved.

`/movenpc id x y` (`MoveNpcCommand`): only the owner's character may; the place is kept in
`mu_plugins.npc_place` and taken again at every start. `0 0` puts the NPC back.

## Change it

- add a plugin: a new `[PlugIn]` class under `plugins/`, public OpenMU types only. Rebuild with
  `mu update` (or `docker build -t mu-openmu:local openmu`).
- another OpenMU version: `mu config` > OpenMU version. The DLL is recompiled against that image, so
  an API change shows up as a build error, not at run time.
- a database newer than the last release: `mu config` > OpenMU version > the latest main branch (each
  `mu update` takes OpenMU's newest commit) or a fixed commit or tag; OpenMU's own
  `src/Startup/Dockerfile` builds the base image.

## Tests

MDx adds the GM command `/npcprice grupo numero preço` to set the NPC purchase price
in Zen for an item definition across merchants. Use `-1` for the original price.
Prices persist in `mu_plugins.npc_price`. Reopen the shop to refresh its displayed prices.
The server charges the configured amount directly.

`mu rules` applies the files of `install/cli/mdxRules.ts` again; `mu update` runs it with the new version's own list.
`mu restart-game` restarts OpenMU, then the proxy, and runs `mu status`.
The updater applies the versioned drop and travel rules after taking a backup.
Ordinary excellent drops use monster level for difficulty tiers, with item levels
from +0 to +7 and one or two excellent options. Items requiring level 380 or
above are excluded from the ordinary pool.

The Blender pipeline in `tools/blender` refines surface normals and exports
rigged GLBs. Its validator preserves animation order, skin joint counts and
texture names. Incompatible exports remain unchanged. This process does not
create new character geometry or hand-painted textures.

Built and run by the installer's end-to-end run: the plugins appear active in
`config."PlugInConfiguration"` and `logs/events-*.jsonl` is written. Its `check`
(`install/cli/loginCheck.ts`) plays the game as the test GM: module frames dropped before the world
and read in it, and the login tokens (issue, token login reaching the character list, the replaced
and a junk token refused, the new one working). Nothing here is compiled outside the image.
