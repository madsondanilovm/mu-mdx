import { t } from '@/i18n';
import { uiClick } from '@/controllers/sound/sfx';

type Action = (() => void) | undefined;

const ICONS = {
  create: 'M12 5v14M5 12h14',
  menu: 'M5 7h14M5 12h14M5 17h14',
  connect: 'M5 12h13M13 6l6 6-6 6',
  delete: 'M6 6l12 12M18 6L6 18',
} as const;

/** Inline: `#root svg` rules carry an id, so a class cannot size it. */
const ICON = { width: 22, height: 22 } as const;

function BarButton({ icon, main, onClick }: { icon: keyof typeof ICONS; main?: boolean; onClick: Action }) {
  return (
    <button type="button" className={main ? 'lineup-button is-main' : 'lineup-button'} disabled={!onClick} onClick={onClick && uiClick(onClick)}>
      <svg viewBox="0 0 24 24" style={ICON} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d={ICONS[icon]} />
      </svg>
      <span>{t(`characters.${icon}`)}</span>
    </button>
  );
}

/** `closeLineup`: the page's four buttons with their names; no action greys one out. */
export function LineupBar(props: { status: string | null; onCreate: Action; onMenu: Action; onConnect: Action; onDelete: Action }) {
  return (
    <div className="lineup-bar">
      <div className="lineup-side">
        <BarButton icon="create" onClick={props.onCreate} />
        <BarButton icon="menu" onClick={props.onMenu} />
      </div>
      <div className="lineup-status">{props.status}</div>
      <div className="lineup-side">
        <BarButton icon="delete" onClick={props.onDelete} />
        <BarButton icon="connect" main onClick={props.onConnect} />
      </div>
    </div>
  );
}
