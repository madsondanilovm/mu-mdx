# mdx_vaults

The client half of the vaults and the inventory expansions: up to fifty vaults an account, each of two sheets of 8 x 15,
and four expansions of 32 squares a character. The rules, `/bau` and the two items (14/162, 14/163) are the server's:
`openmu/plugins/GameLogic/MdxVault/` ([openmu/readme.md](../../../openmu/readme.md)).

## Public API
- `vaults`: the observable state (`count`, `open`).
- `openVault(number)`: another vault in place of the open one, from the arrows on the window. `/bau <number>` only chooses which one the keepers open.
- `MOST_VAULTS`, `MOST_EXTENSIONS`.

## How it works
- The server opens a vault with the packets the NPC's has always had, after one frame of ours that says which it is
  (`{ vault, vaults }`), so the store of the open one stays `Economy.vaultItems`.
- `{ extensions }` comes when an expansion is used (at entry `CharacterInformation` says it): `Hero.setInventoryExtensions`
  makes the bag that long. Its squares are drawn by `versions/shared/ui/windows/inventory_ext/`.
- Tests: `vaults.test.ts`.
