# mdx_master

The client half of the Master Reset: every 50 resets are worth one. A character saves them up and swaps them for
equipment. The rules and the books are the server's: `openmu/plugins/GameLogic/MdxMaster/`
([openmu/readme.md](../../../openmu/readme.md)). The page is in the MD Shop (`versions/shared/ui/windows/md_shop/master`).

## Public API
- `master`: the observable state (`done`, `available`, `resets`, `need`, `level`, `zen`, `missing`, `result`, `rewards`...).
- `loadMaster()`, `doMasterReset()`, `claimReward(reward, options)`: ask the server; the answer lands in `master`.
- `costOf(reward, options)`, `isWing(reward)`, `MASTER_RESET`: the prices.
- `showMasterPage()`: opens the MD Shop on the Master Reset page.
