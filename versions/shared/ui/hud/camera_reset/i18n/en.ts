/** English text of the `camera_reset` HUD element. See src/i18n/readme.md. */

const en = {
  'camera.reset': 'Reset camera',
  'camera.firstPerson': 'Play in first person',
  'camera.firstPerson.leave': 'Leave first person',
  'camera.walkKeys': 'Walk with W A S D for better play in first person?',
  'camera.on': 'Yes',
  'camera.off': 'No',
  'camera.walkKeys.hint': 'Click the game to look with the mouse. Esc frees the cursor. Without the click, A and D turn.',
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'versions/shared/ui/hud/camera_reset': typeof en;
  }
}
