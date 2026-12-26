# mdx_shop

The client half of the MD Shop: its state and requests, over module packets (JSON). The server half and all
the rules are `openmu/plugins/GameLogic/MdxShop/` ([openmu/readme.md](../../../openmu/readme.md)).

## Public API
- `shop`: the observable state (`products`, `packages`, `coins`, `rate`, `infinite`, `owner`, `vip`, `taken`,
  `purchases`, `charge`, `message`, `busy`).
- `openShop()`, `buy(product, count)`, `collect(id)`, `loadPurchases()`, `sendCoins(to, amount)`,
  `exchange(count)`, `changeRate(coins)`, `payPackage(index)`, `changeProduct(product, change)`: ask the server; the answer lands in `shop`.
- `leftToday(product)`, `inClass(product, family)`, `shopItem(product)`: what a card needs.

## How it works
- A product's id says what it is: `group-number-level-variant-days`, or `vip-days`.
- Coins come from Master Resets (`exchange`, `rate` coins each, `inMasters` the other way round). The Pix page shows only where
  the server sells coins (`SellsCoins` in `MdxShopPlugIn`, off).
- The server sends the catalogue in parts of 200 rows, then the coin packages, then the wallet.
- The price the player saw goes with each purchase; the server refuses when it has changed.
