/** MU MDx's Discord server (ours). The site keeps its own copy: `site/config.js`. */
const DISCORD_INVITE = 'https://discord.gg/rsatM3p2C';

export function openDiscord(): void {
  window.open(DISCORD_INVITE, '_blank', 'noopener,noreferrer');
}
