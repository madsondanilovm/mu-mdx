import './style.less';
import { useEffect, useState, type ReactNode } from 'react';
import { observer } from 'mobx-react-lite';
import { runInAction } from 'mobx';
import { t } from '@/i18n';
import { HeroSkills } from '@/modules/skills';
import { Hero } from '@/modules/hero';
import { Ecs } from '@/ecs/current';
import { isKey } from '@/controllers/interface/keyBindings';
import { BaseClass, getBaseClass } from '@/modules/hero/characterStats';
import { skillDefinition, type SkillDefinition } from '@versions/shared/skills/skillsDatabase';
import { skillDisplayName } from '@/controllers/assets';
import { uiClick } from '@/controllers/sound/sfx';
import { useEventBus } from '@/controllers/interface/hooks';
import { useIsMobile } from '@/controllers/interface/mobile';
import { useWindowChrome } from '@/controllers/interface/components/mu_window';
import { SkillIcon } from '../../components/skill_icon';
import { GameOptions, setGameOption } from '@/controllers/settings';
import { serverSetting } from '@/modules/servers/serverManifest';
import { MuHelper } from '@/modules/mu_helper';
import { isHelperBuff } from '@/modules/mu_helper/loop';
import { learnedForm } from '@/modules/mu_helper/autoSkills';
import { MAX_FILTERED_ITEM_CHARS } from '@/modules/mu_helper/itemFilters';
import {
  MAX_EXTRA_ITEM_CHARS,
  MAX_EXTRA_ITEMS,
  MAX_HUNTING_RANGE,
  MAX_OBTAINING_RANGE,
  type DarkRavenMode,
  type MuHelperConfig,
} from '@/modules/mu_helper/config';
import {
  ensureMuHelperWatching,
  MuHelperState,
  resetMuHelperDraft,
  saveMuHelperConfig,
  toggleMuHelperWindow,
} from '@/modules/mu_helper/state';

/**
 * The MU Helper's settings, every option of `CNewUIMuHelper` (NewUIMuHelper.cpp) in a look of ours:
 * three tabs (hunt, support, obtain), the skill list over them and Start / Save at the foot. The
 * rows of a class follow `RegisterBoxCharacter`.
 */

const WINDOW_ID = 'mu-helper';
const WIDTH = 500;
const HEIGHT = 520;
/** Over the touch controls (400, 1000 in `hud/mobile_controls`), as the MD Shop. */
const MOBILE_LAYER = 1200;

type Draft = MuHelperConfig;

function edit(fn: (draft: Draft) => void): void {
  runInAction(() => fn(MuHelperState.draft));
}

const Card = ({ title, children }: { title?: string; children: ReactNode }) => (
  <section className="helper-card">
    {title && <h3>{title}</h3>}
    {children}
  </section>
);

const Check = ({ label, checked, onChange, title }: { label: string; checked: boolean; onChange: (value: boolean) => void; title?: string }) => (
  <button type="button" role="switch" aria-checked={checked} className="helper-check" title={title} onClick={uiClick(() => onChange(!checked))}>
    <span>{label}</span>
    <i />
  </button>
);

const NumberInput = ({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (value: number) => void }) => (
  <label className="helper-number">
    <span>{label}</span>
    <input
      type="text"
      inputMode="numeric"
      maxLength={3}
      value={value}
      onKeyDown={event => event.stopPropagation()}
      onChange={event => {
        const parsed = parseInt(event.target.value, 10);
        onChange(Math.max(0, Math.min(max, Number.isNaN(parsed) ? 0 : parsed)));
      }}
    />
  </label>
);

const Slider = ({ label, value, min, max, step = 1, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (value: number) => void }) => (
  <label className="helper-slider">
    <span>{label}</span>
    <input type="range" aria-label={label} min={min} max={max} step={step} value={value} onKeyDown={event => event.stopPropagation()} onChange={event => onChange(Number(event.target.value))} />
    <b>{step === 10 ? `${value}%` : value}</b>
  </label>
);

/** `FilterByAttackSkills`: what an attack slot may hold. */
function isAttackSkill(def: SkillDefinition): boolean {
  return (
    (def.type === 'DirectHit' || def.type === 'AreaSkillAutomaticHits' || def.type === 'AreaSkillExplicitTarget') &&
    (def.damage > 0 || def.damageType !== 'None')
  );
}

type PickerTarget = { kind: 'skill' | 'buff'; index: 0 | 1 | 2 };

const skillName = (num: number): string => skillDisplayName(num) ?? skillDefinition(num)?.name ?? '';

const SkillSlot = observer(({ num, label, auto, onClick }: { num: number; label?: string; auto: boolean; onClick: () => void }) => {
  const shown = learnedForm(num) || num;
  return (
    <button type="button" className={`helper-slot${num > 0 || auto ? ' is-set' : ''}`} onClick={uiClick(onClick)}>
      <i>{num > 0 ? <SkillIcon number={shown} /> : <b>{auto ? 'A' : '+'}</b>}</i>
      <span>
        {label && <small>{label}</small>}
        {num > 0 ? skillName(shown) : t(auto ? 'muHelper.auto' : 'muHelper.none')}
      </span>
    </button>
  );
});

const SkillPicker = observer(({ target, onDone }: { target: PickerTarget; onDone: () => void }) => {
  const options = HeroSkills.skills
    .map(s => skillDefinition(s.number))
    .filter((def): def is SkillDefinition => !!def && (target.kind === 'skill' ? isAttackSkill(def) : isHelperBuff(def.num)));
  const auto = serverSetting('muHelperAuto') && (target.kind === 'buff' || target.index === 0);
  const slots = target.kind === 'skill' ? 'skills' : 'buffs';
  const current = MuHelperState.draft[slots][target.index];

  const pick = (num: number) => {
    edit(draft => (draft[slots][target.index] = num));
    onDone();
  };

  return (
    <div className="helper-picker" data-no-drag>
      <header>
        <h3>{t('muHelper.pickSkill')}</h3>
        <button type="button" className="helper-close" aria-label={t('common.close')} onClick={uiClick(onDone)}>×</button>
      </header>
      <div className="helper-picker-list">
        <button type="button" className="helper-slot is-set" aria-pressed={current === 0} onClick={uiClick(() => pick(0))}>
          <i><b>{auto ? 'A' : '×'}</b></i>
          <span>{t(auto ? 'muHelper.auto' : 'muHelper.none')}</span>
        </button>
        {options.map(def => (
          <button key={def.num} type="button" className="helper-slot is-set" aria-pressed={learnedForm(current) === def.num} onClick={uiClick(() => pick(def.num))}>
            <i><SkillIcon number={def.num} /></i>
            <span>{skillName(def.num)}</span>
          </button>
        ))}
      </div>
      {options.length === 0 && <p>{t('muHelper.noSkills')}</p>}
    </div>
  );
});

/** One activation skill: its slot, then when it goes out (the original's `CNewUIMuHelperExt`). */
const ActivationSkill = observer(({ index, onPick }: { index: 1 | 2; onPick: () => void }) => {
  const draft = MuHelperState.draft;
  const cond = draft.skillConditions[index];
  return (
    <div className="helper-activation">
      <SkillSlot num={draft.skills[index]} label={t('muHelper.activationSkill', { index })} auto={false} onClick={onPick} />
      {draft.skills[index] > 0 && (
        <>
          <div className="helper-segments">
            <button type="button" aria-pressed={cond.onTimer} onClick={uiClick(() => edit(d => Object.assign(d.skillConditions[index], { onTimer: !cond.onTimer, onCondition: false })))}>{t('muHelper.timer')}</button>
            <button type="button" aria-pressed={cond.onCondition} onClick={uiClick(() => edit(d => Object.assign(d.skillConditions[index], { onCondition: !cond.onCondition, onTimer: false })))}>{t('muHelper.condition')}</button>
          </div>
          {cond.onTimer && <NumberInput label={t('muHelper.timer')} value={draft.skillIntervals[index]} max={999} onChange={value => edit(d => (d.skillIntervals[index] = value))} />}
          {cond.onCondition && (
            <>
              <div className="helper-segments">
                {(['nearby', 'attacking'] as const).map(basis => (
                  <button key={basis} type="button" aria-pressed={cond.basis === basis} onClick={uiClick(() => edit(d => (d.skillConditions[index].basis = basis)))}>
                    {t(basis === 'nearby' ? 'muHelper.basisNearby' : 'muHelper.basisAttacking')}
                  </button>
                ))}
              </div>
              <Slider label={t('muHelper.minMobs', { count: cond.minMobs })} value={cond.minMobs} min={2} max={5} onChange={value => edit(d => (d.skillConditions[index].minMobs = value))} />
            </>
          )}
        </>
      )}
    </div>
  );
});

type Tab = { onPick: (target: PickerTarget) => void };

const HuntTab = observer(({ onPick }: Tab) => {
  const draft = MuHelperState.draft;
  const baseClass = getBaseClass(Hero.charClass);
  const auto = serverSetting('muHelperAuto');
  return (
    <>
      <Card title={t('muHelper.basicSkill')}>
        <SkillSlot num={draft.skills[0]} auto={auto} onClick={() => onPick({ kind: 'skill', index: 0 })} />
        {auto && draft.skills[0] === 0 && <p>{t('muHelper.autoHint')}</p>}
        <div className="helper-columns">
          <ActivationSkill index={1} onPick={() => onPick({ kind: 'skill', index: 1 })} />
          {baseClass !== BaseClass.DarkLord && <ActivationSkill index={2} onPick={() => onPick({ kind: 'skill', index: 2 })} />}
        </div>
        {baseClass === BaseClass.Knight && <Check label={t('muHelper.combo')} checked={draft.useCombo} onChange={value => edit(d => (d.useCombo = value))} />}
      </Card>
      <Card>
        <Slider label={t('muHelper.huntRange')} value={draft.huntingRange || MAX_HUNTING_RANGE} min={1} max={MAX_HUNTING_RANGE} onChange={value => edit(d => (d.huntingRange = value))} />
        <Check label={t('muHelper.returnToPosition')} checked={draft.returnToOriginalPosition} onChange={value => edit(d => (d.returnToOriginalPosition = value))} />
        {draft.returnToOriginalPosition && <NumberInput label={t('muHelper.awaySeconds')} value={draft.maxSecondsAway} max={15} onChange={value => edit(d => (d.maxSecondsAway = value))} />}
        <Check label={t('muHelper.longRange')} checked={draft.longRangeCounterAttack} onChange={value => edit(d => (d.longRangeCounterAttack = value))} />
      </Card>
    </>
  );
});

const SupportTab = observer(({ onPick }: Tab) => {
  const draft = MuHelperState.draft;
  const baseClass = getBaseClass(Hero.charClass);
  const elf = baseClass === BaseClass.Elf;
  const partyClass = baseClass === BaseClass.Wizard || elf;
  const auto = serverSetting('muHelperAuto') && !draft.buffs.some(num => num > 0);
  const percent = (key: 'healThreshold' | 'healPartyThreshold' | 'potionThreshold') => (
    <Slider label={t('muHelper.atPercentHp', { percent: draft[key] })} value={draft[key]} min={0} max={100} step={10} onChange={value => edit(d => (d[key] = value))} />
  );
  return (
    <>
      <Card>
        <Check label={t('muHelper.potion')} checked={draft.useHealPotion} onChange={value => edit(d => (d.useHealPotion = value))} />
        {draft.useHealPotion && percent('potionThreshold')}
        {elf && <Check label={t('muHelper.autoHeal')} checked={draft.autoHeal} onChange={value => edit(d => (d.autoHeal = value))} />}
        {elf && draft.autoHeal && percent('healThreshold')}
        {elf && <Check label={t('muHelper.partyHeal')} checked={draft.autoHealParty} onChange={value => edit(d => (d.autoHealParty = value))} />}
        {elf && draft.autoHealParty && percent('healPartyThreshold')}
        {baseClass === BaseClass.Summoner && <Check label={t('muHelper.drainLife')} checked={draft.useDrainLife} onChange={value => edit(d => (d.useDrainLife = value))} />}
        {baseClass === BaseClass.Summoner && draft.useDrainLife && percent('healThreshold')}
      </Card>
      <Card title={t('muHelper.buffs')}>
        <div className="helper-columns">
          {([0, 1, 2] as const).map(index => <SkillSlot key={index} num={draft.buffs[index]} auto={auto} onClick={() => onPick({ kind: 'buff', index })} />)}
        </div>
        <Check label={t('muHelper.buffDuration')} checked={draft.buffDuration} onChange={value => edit(d => (d.buffDuration = value))} />
        {partyClass && <Check label={t('muHelper.supportParty')} checked={draft.supportParty} onChange={value => edit(d => (d.supportParty = value))} />}
        {partyClass && draft.supportParty && <Check label={t('muHelper.buffDurationParty')} checked={draft.buffDurationParty} onChange={value => edit(d => (d.buffDurationParty = value))} />}
        {(!draft.buffDuration || (draft.supportParty && !draft.buffDurationParty)) && (
          <NumberInput label={t('muHelper.buffInterval')} value={draft.buffCastInterval} max={999} onChange={value => edit(d => (d.buffCastInterval = value))} />
        )}
      </Card>
      {baseClass === BaseClass.DarkLord && (
        <Card title="Dark Raven">
          <Check label={t('muHelper.useRaven')} checked={draft.useDarkRaven} onChange={value => edit(d => (d.useDarkRaven = value))} />
          {draft.useDarkRaven && (
            <div className="helper-segments">
              {(['muHelper.ravenCease', 'muHelper.ravenAuto', 'muHelper.ravenTogether'] as const).map((key, mode) => (
                <button key={key} type="button" aria-pressed={draft.darkRavenMode === mode} onClick={uiClick(() => edit(d => (d.darkRavenMode = mode as DarkRavenMode)))}>{t(key)}</button>
              ))}
            </div>
          )}
        </Card>
      )}
      <Card>
        <Check label={t('muHelper.repair')} checked={draft.repairItem} onChange={value => edit(d => (d.repairItem = value))} />
      </Card>
    </>
  );
});

const PICKS = [
  ['pickZen', 'muHelper.pickZen'],
  ['pickJewel', 'muHelper.pickJewel'],
  ['pickExcellent', 'muHelper.pickExcellent'],
  ['pickAncient', 'muHelper.pickAncient'],
] as const;

const ObtainTab = observer(() => {
  const draft = MuHelperState.draft;
  const [itemName, setItemName] = useState('');
  // The player's item filters (ours) take longer entries; the blob keeps 14 characters of each.
  const maxChars = GameOptions.helperItemFilters ? MAX_FILTERED_ITEM_CHARS : MAX_EXTRA_ITEM_CHARS;

  const addItem = () => {
    const name = itemName.trim().slice(0, maxChars);
    if (!name) return;
    edit(d => {
      if (d.extraItems.length < MAX_EXTRA_ITEMS && !d.extraItems.includes(name)) d.extraItems.push(name);
      d.pickExtraItems = true;
    });
    setItemName('');
  };

  return (
    <>
      <Card>
        <Slider label={t('muHelper.obtainRange')} value={draft.obtainRange || MAX_OBTAINING_RANGE} min={1} max={MAX_OBTAINING_RANGE} onChange={value => edit(d => (d.obtainRange = value))} />
        <Check label={t('muHelper.pickAll')} checked={draft.pickAllItems} onChange={value => edit(d => (d.pickAllItems = value))} />
        {!draft.pickAllItems && (
          <div className="helper-columns">
            {PICKS.map(([key, text]) => <Check key={key} label={t(text)} checked={draft[key]} onChange={value => edit(d => (d[key] = value))} />)}
          </div>
        )}
      </Card>
      {!draft.pickAllItems && (
        <Card>
          <Check label={t('muHelper.pickExtra')} checked={draft.pickExtraItems} onChange={value => edit(d => (d.pickExtraItems = value))} />
          <Check label={t('muHelper.itemFilters')} title={t('muHelper.itemFilters.hint')} checked={GameOptions.helperItemFilters} onChange={value => setGameOption('helperItemFilters', value)} />
          <div className="helper-add">
            <input
              type="text"
              maxLength={maxChars}
              placeholder={t('muHelper.itemName')}
              value={itemName}
              onKeyDown={event => {
                event.stopPropagation();
                if (event.key === 'Enter') addItem();
              }}
              onChange={event => setItemName(event.target.value)}
            />
            <button type="button" onClick={uiClick(addItem)}>{t('muHelper.addItem')}</button>
          </div>
          <div className="helper-items">
            {draft.extraItems.map((name, i) => (
              <button key={name} type="button" aria-label={`${t('muHelper.removeItem')} ${name}`} onClick={uiClick(() => edit(d => d.extraItems.splice(i, 1)))}>{name} ×</button>
            ))}
          </div>
        </Card>
      )}
    </>
  );
});

const TABS = ['muHelper.tabHunt', 'muHelper.tabSupport', 'muHelper.tabObtain'] as const;

export const MuHelperWindow = observer(() => {
  const open = MuHelperState.windowOpen;
  const mobile = useIsMobile();
  const [tab, setTab] = useState(0);
  const [picker, setPicker] = useState<PickerTarget | null>(null);
  const close = () => toggleMuHelperWindow(false);
  const chrome = useWindowChrome(WINDOW_ID, { width: WIDTH, height: HEIGHT, onClose: close });

  useEventBus('keyPressed', key => {
    if (isKey('muHelperConfig', key) && Ecs.world?.playerEntity) toggleMuHelperWindow();
  });

  useEffect(() => {
    if (open) ensureMuHelperWatching();
    else setPicker(null);
  }, [open]);

  if (!open) return null;

  const running = MuHelper.active;
  /** Start hunts with what the window shows, so it saves first. */
  const toggle = () => {
    if (!running) saveMuHelperConfig();
    MuHelper.toggleMuHelper();
  };

  return (
    <section
      ref={chrome.ref as React.Ref<HTMLElement>}
      role="dialog"
      aria-label={t('muHelper.title')}
      className={`mu-helper-window${mobile ? ' is-mobile' : ''}`}
      onPointerDown={mobile ? undefined : chrome.onPointerDown}
      style={mobile ? { zIndex: MOBILE_LAYER } : {
        ...chrome.style,
        ...(chrome.anchored ? { left: '50%', top: '50%', transform: `translate(-50%, -50%) scale(${chrome.scale})`, transformOrigin: 'center' } : {}),
      }}
    >
      <header>
        <i className={running ? 'is-on' : ''} />
        <h2>{t('muHelper.title')}</h2>
        <button type="button" data-no-drag className="helper-close" aria-label={t('common.close')} onClick={uiClick(close)}>×</button>
      </header>
      <nav data-no-drag>
        {TABS.map((key, i) => <button key={key} type="button" aria-pressed={tab === i} onClick={uiClick(() => setTab(i))}>{t(key)}</button>)}
      </nav>
      <div key={tab} className="helper-body" data-no-drag>
        {tab === 0 ? <HuntTab onPick={setPicker} /> : tab === 1 ? <SupportTab onPick={setPicker} /> : <ObtainTab />}
      </div>
      <footer data-no-drag>
        <button type="button" onClick={uiClick(resetMuHelperDraft)}>{t('muHelper.init')}</button>
        <button type="button" onClick={uiClick(saveMuHelperConfig)}>{t('muHelper.save')}</button>
        <button type="button" className={running ? 'is-stop' : 'is-start'} onClick={uiClick(toggle)}>{t(running ? 'muHelperButtons.stop' : 'muHelperButtons.start')}</button>
      </footer>
      {picker && <SkillPicker target={picker} onDone={() => setPicker(null)} />}
    </section>
  );
});
