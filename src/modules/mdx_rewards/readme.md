# mdx_rewards

The client half of the online reward: the time an account spends in the world, and what it may claim for it. The rules are the
server's (`openmu/plugins/GameLogic/Rewards/OnlineRewardPlugIn.cs`).

## Public API
- `rewardState`: the observable state (seconds of the running hour, of the day and of the week, the last result).
- `claimReward()`: a Jewel of Bless and `HOUR_COINS` MD Coins for a full hour. `claimWeeklyReward()`: a feather for `WEEK_GOAL`.

## How it works
- Every 30 seconds in the world it sends `pulse`; the server counts the time itself. A full hour waits until it is claimed, and
  the next one starts then.
