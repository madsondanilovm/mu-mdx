/** When the events open, read from OpenMU's own configuration: the timetables an admin edits in its panel. */

export type EventRow = {
  readonly title: string;
  readonly text: string;
  /** The embed's side colour. */
  readonly colour: number;
};

/** The start plugins of OpenMU 0.9 (`[Guid]` in `GameLogic/PlugIns/PeriodicTasks`, `InvasionEvents`). */
export const EVENTS: Readonly<Record<string, EventRow>> = {
  '95e68c14-ad87-4b3c-af46-45b8f1c3bc2a': { title: '🩸 Castelo de Sangue abriu!', text: 'Leve o seu Manto da Invisibilidade e entre antes que o portão feche.', colour: 0xb3261e },
  '61c61a58-211e-4d6a-9ea1-d25e0c4a47c5': { title: '😈 Praça do Demônio abriu!', text: 'Leve o seu Convite do Diabo e entre antes que o portão feche.', colour: 0x7b2fb5 },
  '3ad96a70-ed24-4979-80b8-169e461e548f': { title: '⚔️ Castelo do Caos abriu!', text: 'O último de pé vence. Leve a Armadura do Guarda.', colour: 0x2f6fd0 },
  '06d18a9e-2919-4c17-9dbc-6e4f7756495c': { title: '🐉 Invasão dourada!', text: 'Monstros dourados apareceram. O mapa está no aviso dentro do jogo.', colour: 0xe0a526 },
  '548a76cc-242c-441c-bc9d-6c22745a2d72': { title: '🔥 Invasão do Dragão Vermelho!', text: 'Procure o dragão. O mapa está no aviso dentro do jogo.', colour: 0xd9381e },
  '4b5d0f55-5b26-4447-b9c0-c272e5d0a141': { title: '🧙 Invasão do Mago Branco!', text: 'A tropa do Mago Branco chegou. O mapa está no aviso dentro do jogo.', colour: 0xd8d8e8 },
  '6542e452-9780-45b8-85ae-4036422e9a6e': { title: '🎉 Hora Feliz!', text: 'Aproveite: a experiência está maior por tempo limitado.', colour: 0x3fae5a },
};

export type Timetable = {
  readonly id: string;
  /** Seconds after midnight UTC, the players' entrance already counted in. */
  readonly times: readonly number[];
};

const DAY = 86_400;

/** `HH:MM[:SS[.f]]` to seconds, or null. */
export function clockSeconds(text: unknown): number | null {
  const m = typeof text === 'string' ? /^(\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?$/.exec(text) : null;
  return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3] ?? 0) : null;
}

/** A field whatever its case; a list comes bare or as `{ $values }`, as System.Text.Json writes references. */
function field(o: Record<string, unknown>, name: string): unknown {
  const key = Object.keys(o).find(k => k.toLowerCase() === name);
  const value = key ? o[key] : undefined;
  return value && typeof value === 'object' && '$values' in value ? (value as { $values: unknown }).$values : value;
}

/** One `PlugInConfiguration` row, or null when it is off, not an event of ours, or has no timetable. */
export function readTimetable(row: { TypeId: string; IsActive: boolean; CustomConfiguration: string | null }): Timetable | null {
  const id = row.TypeId.toLowerCase();
  if (!row.IsActive || !EVENTS[id] || !row.CustomConfiguration) return null;
  let config: unknown;
  try {
    config = JSON.parse(row.CustomConfiguration);
  } catch {
    return null;
  }
  if (!config || typeof config !== 'object') return null;
  const list = field(config as Record<string, unknown>, 'timetable');
  if (!Array.isArray(list)) return null;
  const delay = clockSeconds(field(config as Record<string, unknown>, 'prestartmessagedelay')) ?? 0;
  const times = list.map(clockSeconds).filter((s): s is number => s !== null).map(s => (s + delay) % DAY);
  return times.length ? { id, times } : null;
}

/** The events that opened after `from` and up to `to` (epoch ms), oldest first. */
export function openedBetween(tables: readonly Timetable[], from: number, to: number): { id: string; at: number }[] {
  const out: { id: string; at: number }[] = [];
  const midnight = Math.floor(from / 1000 / DAY) * DAY;
  for (const { id, times } of tables) {
    for (let day = midnight; day * 1000 <= to; day += DAY) {
      for (const s of times) {
        const at = (day + s) * 1000;
        if (at > from && at <= to) out.push({ id, at });
      }
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

/** When each event opens next, soonest first. */
export function nextOpenings(tables: readonly Timetable[], now: number): { id: string; at: number }[] {
  return tables
    .map(({ id, times }) => {
      const midnight = Math.floor(now / 1000 / DAY) * DAY;
      return { id, at: Math.min(...times.flatMap(s => [midnight + s, midnight + DAY + s]).map(s => s * 1000).filter(at => at > now)) };
    })
    .sort((a, b) => a.at - b.at);
}
