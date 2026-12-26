# discord

Posts from the game to the Discord server. One small service (`mu-services` image), no bot: each channel is a
webhook, and it only reads (OpenMU's `PlugInConfiguration`, the proxy's `/presence`, the game port).

- Events channel (`DISCORD_EVENTS_WEBHOOK`): each event as it opens, and one status message (online, players,
  next events) rewritten every two minutes. The times are the timetables of OpenMU's admin panel.
- News channel (`DISCORD_NEWS_WEBHOOK`): each new entry of `news.json`, and the game going down or coming back.
  Down means two minutes without an answer; a box that is off cannot say so.
- `players` are the accounts connected through the proxy: OpenMU's own bots do not count.

## Files

- `server/main.ts` the loop; `schedule.ts` timetables; `webhook.ts` posting; `news.ts` updates; `watch.ts` up and down.
- `news.json` newest first. To announce an update, add an entry with a new `id` on top; it is posted once.
- `avatar.jpg` the picture of both webhooks, set at the start after it changes.
- State (last news, status message id, picture): `/data/discord/state.json`.

## Connect

`mu discord` on the server asks for the two webhook addresses (hidden while pasted) and restarts only this
service. The addresses are secrets: they live in `mu.env` and `env/discord.env`, never in git or in a log.
It also asks for the public invite players see on the chat, in the guide and in the welcome window (`MU_DISCORD_INVITE`,
`server.json` `discordInvite`; empty hides the button).
