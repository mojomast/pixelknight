import { pxUrl } from './adapters/dom/pxurl.ts';
import { RELICS } from './content/relics.ts';
import type { RelicDef } from './content/relics.ts';
import { LOADOUT_SLOTS, toggleRelic } from './loadout.ts';

/**
 * DOM presentation for the pre-run loadout (card #84). Same contract as ShopPanel:
 * the game polls the gamepad and forwards nav()/press()/close(); this module has no
 * game-loop or storage imports. The game owns persistence in onConfirm.
 */

export type LoadoutPanelOptions = {
  /** Called with the final selection when the player presses Start adventure. */
  onConfirm: (ids: string[]) => void;
  onClose?: () => void;
};

const STYLE_ID = 'loadoutui-panel-style';

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const STYLE_TEXT = `
  .loadoutui-overlay, .loadoutui-overlay * { box-sizing: border-box; }
  .loadoutui-overlay {
    position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; padding: 16px;
    color: #f4e6c8; background: #090d16e8; font-family: system-ui, "Segoe UI", sans-serif;
  }
  .loadoutui-overlay[hidden] { display: none; }
  .loadoutui-dialog {
    display: flex; flex-direction: column; width: min(760px, 96vw); max-height: 92vh; overflow: hidden;
    background: #141926; border: 2px solid #e2b15a; box-shadow: 0 18px 48px #000000aa;
  }
  .loadoutui-head { padding: 16px 20px 10px; background: #182032; border-bottom: 1px solid #3c4b68; }
  .loadoutui-kicker { margin: 0 0 3px; color: #7ce8ff; font-size: 12px; letter-spacing: 0.14em; }
  .loadoutui-title { margin: 0; color: #ffe4a0; font-size: 24px; }
  .loadoutui-count { margin: 6px 0 0; color: #ffbd75; font-weight: 800; font-variant-numeric: tabular-nums; }
  .loadoutui-list { display: grid; gap: 8px; padding: 12px 20px; overflow-y: auto; min-height: 0; }
  .loadoutui-empty { margin: 0; padding: 24px 20px; color: #d5e0ee; text-align: center; }
  .loadoutui-item, .loadoutui-btn { font: inherit; cursor: pointer; color: #f4e6c8; }
  .loadoutui-item {
    display: grid; grid-template-columns: 34px minmax(0, 1fr) auto; gap: 10px; align-items: center;
    padding: 10px; text-align: left; background: #1a2132; border: 2px solid #556a8c;
  }
  .loadoutui-item:hover:not(:disabled) { background: #232d45; border-color: #ffd978; }
  .loadoutui-item.loadoutui-carried { border-color: #7ce8ff; background: #243049; }
  .loadoutui-item:disabled { cursor: default; opacity: 0.55; }
  .loadoutui-icon { width: 34px; height: 34px; image-rendering: pixelated; background: #ffd978; }
  .loadoutui-name { display: block; color: #ffe4a0; font-size: 15px; }
  .loadoutui-kind { display: block; color: #9fd0ff; font-size: 11px; }
  .loadoutui-desc { display: block; color: #e4edf6; font-size: 13px; line-height: 1.35; }
  .loadoutui-syn { display: block; color: #b6c8dc; font-size: 12px; font-style: italic; }
  .loadoutui-state { color: #c5d5e6; font-size: 12px; font-weight: 800; }
  .loadoutui-carried .loadoutui-state { color: #7ce8ff; }
  .loadoutui-actions { display: flex; gap: 10px; justify-content: flex-end; padding: 10px 20px; background: #0e131e; border-top: 1px solid #3c4b68; }
  .loadoutui-btn { min-width: 110px; min-height: 44px; padding: 8px 14px; background: #20283c; border: 1px solid #7e98c0; }
  .loadoutui-btn:hover { background: #2e3954; }
  .loadoutui-start { border-color: #e2b15a; color: #ffe4a0; }
  .loadoutui-hint { margin: 0; padding: 8px 20px 10px; color: #d5deea; background: #0e131e; font-size: 12px; text-align: center; }
  .loadoutui-item:focus-visible, .loadoutui-btn:focus-visible { outline: 2px solid #7ce8ff; outline-offset: 2px; }
`;

/** A modal list of owned relics; pick up to LOADOUT_SLOTS, then start the adventure. */
export class LoadoutPanel {
  private readonly onConfirm: (ids: string[]) => void;
  private readonly onClose: (() => void) | undefined;
  private readonly overlay: HTMLDivElement;
  private readonly dialog: HTMLElement;
  private readonly count: HTMLParagraphElement;
  private readonly list: HTMLDivElement;
  private readonly clearButton: HTMLButtonElement;
  private readonly startButton: HTMLButtonElement;
  private readonly onDocumentKeyDown: (event: KeyboardEvent) => void;

  private owned: readonly string[] = [];
  private chosen: string[] = [];
  private relicButtons: HTMLButtonElement[] = [];
  private openFlag = false;
  private disposed = false;
  private previousFocus: HTMLElement | null = null;

  constructor(opts: LoadoutPanelOptions) {
    this.onConfirm = opts.onConfirm;
    this.onClose = opts.onClose;
    if (!document.getElementById(STYLE_ID)) {
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = STYLE_TEXT;
      document.head.append(style);
    }

    this.overlay = element('div', 'loadoutui-overlay');
    this.overlay.hidden = true;
    this.overlay.setAttribute('aria-hidden', 'true');
    this.dialog = element('section', 'loadoutui-dialog');
    this.dialog.setAttribute('role', 'dialog');
    this.dialog.setAttribute('aria-modal', 'true');
    this.dialog.setAttribute('aria-label', 'Choose relics to carry');

    const head = element('header', 'loadoutui-head');
    this.count = element('p', 'loadoutui-count');
    this.count.setAttribute('role', 'status');
    this.count.setAttribute('aria-live', 'polite');
    head.append(element('p', 'loadoutui-kicker', 'LOADOUT'), element('h2', 'loadoutui-title', 'Relics for this adventure'), this.count);

    this.list = element('div', 'loadoutui-list');
    this.list.setAttribute('role', 'group');
    this.list.setAttribute('aria-label', 'Owned relics');

    const actions = element('div', 'loadoutui-actions');
    this.clearButton = element('button', 'loadoutui-btn', 'Clear');
    this.clearButton.type = 'button';
    this.startButton = element('button', 'loadoutui-btn loadoutui-start', 'Start adventure');
    this.startButton.type = 'button';
    actions.append(this.clearButton, this.startButton);

    const hint = element('p', 'loadoutui-hint', 'Arrows or left stick choose · Enter or A toggles · Esc returns to the title');
    this.dialog.append(head, this.list, actions, hint);
    this.overlay.append(this.dialog);

    this.clearButton.addEventListener('click', () => {
      this.chosen = [];
      this.render();
    });
    this.startButton.addEventListener('click', () => {
      if (!this.openFlag) return;
      const ids = [...this.chosen];
      this.hide();
      this.onConfirm(ids);
    });
    this.onDocumentKeyDown = (event: KeyboardEvent): void => {
      if (!this.openFlag) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        this.close();
      } else if (event.key === 'Tab') {
        this.trapTab(event);
      }
    };
    document.body.append(this.overlay);
  }

  /** Show the screen for the profile's owned relics, preselecting the saved loadout. */
  open(owned: readonly string[], chosen: readonly string[]): void {
    if (this.disposed) return;
    if (!this.openFlag) this.previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.owned = owned;
    this.chosen = toggleSeed(owned, chosen);
    this.openFlag = true;
    this.overlay.hidden = false;
    this.overlay.setAttribute('aria-hidden', 'false');
    document.addEventListener('keydown', this.onDocumentKeyDown, true);
    this.render();
    (this.relicButtons[0] ?? this.startButton).focus({ preventScroll: true });
  }

  /** Back to the title without starting; the saved loadout is untouched. */
  close(): void {
    if (!this.openFlag) return;
    this.hide();
    this.onClose?.();
  }

  isOpen(): boolean {
    return this.openFlag && !this.disposed;
  }

  /** Gamepad/keyboard roving focus through relics, then Clear, then Start. */
  nav(dx: number, dy: number): void {
    if (!this.openFlag) return;
    const step = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : Math.sign(dy);
    if (step === 0) return;
    const buttons = this.focusables();
    if (buttons.length === 0) return;
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = at < 0 ? 0 : (at + step + buttons.length) % buttons.length;
    buttons[next]!.focus({ preventScroll: true });
  }

  /** Activate the focused control (confirm button on a pad). */
  press(): void {
    if (!this.openFlag) return;
    const active = document.activeElement;
    if (active instanceof HTMLButtonElement && this.dialog.contains(active) && !active.disabled) active.click();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.openFlag = false;
    document.removeEventListener('keydown', this.onDocumentKeyDown, true);
    this.overlay.remove();
    document.getElementById(STYLE_ID)?.remove();
  }

  private hide(): void {
    this.openFlag = false;
    this.overlay.hidden = true;
    this.overlay.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', this.onDocumentKeyDown, true);
    const focus = this.previousFocus;
    this.previousFocus = null;
    if (focus?.isConnected) focus.focus({ preventScroll: true });
  }

  private focusables(): HTMLButtonElement[] {
    return [...this.relicButtons, this.clearButton, this.startButton].filter((button) => !button.disabled);
  }

  private trapTab(event: KeyboardEvent): void {
    const buttons = this.focusables();
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (!first || !last) return;
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !this.dialog.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private toggle(id: string): void {
    this.chosen = toggleRelic(this.chosen, this.owned, id);
    this.render();
    this.list.querySelector<HTMLButtonElement>(`[data-relic-id="${id}"]`)?.focus({ preventScroll: true });
  }

  private render(): void {
    const full = this.chosen.length >= LOADOUT_SLOTS;
    this.count.textContent = `${this.chosen.length} / ${LOADOUT_SLOTS} carried`;
    this.clearButton.disabled = this.chosen.length === 0;

    const defs: RelicDef[] = this.owned
      .map((id) => RELICS.find((relic) => relic.id === id))
      .filter((relic): relic is RelicDef => relic !== undefined);
    const buttons: HTMLButtonElement[] = [];
    const fragment = document.createDocumentFragment();
    if (defs.length === 0) {
      fragment.append(element('p', 'loadoutui-empty', 'No relics owned yet — go find some'));
    }
    for (const def of defs) {
      const carried = this.chosen.includes(def.id);
      const button = element('button', carried ? 'loadoutui-item loadoutui-carried' : 'loadoutui-item');
      button.type = 'button';
      button.dataset.relicId = def.id;
      button.setAttribute('aria-pressed', carried ? 'true' : 'false');
      // Slots full: uncarried relics look disabled but stay focusable so the reason is readable.
      button.setAttribute('aria-disabled', !carried && full ? 'true' : 'false');
      button.style.opacity = !carried && full ? '0.55' : '';
      const icon = element('img', 'loadoutui-icon');
      icon.src = pxUrl(def.icon);
      icon.alt = '';
      const text = element('span', 'loadoutui-text');
      text.append(
        element('strong', 'loadoutui-name', def.name),
        element('span', 'loadoutui-kind', `${def.socket} · ${def.tag}`),
        element('span', 'loadoutui-desc', def.desc),
      );
      if (def.synergyHint) text.append(element('span', 'loadoutui-syn', def.synergyHint));
      button.append(icon, text, element('span', 'loadoutui-state', carried ? 'Carried' : full ? 'Slots full' : 'Leave'));
      button.addEventListener('click', () => this.toggle(def.id));
      buttons.push(button);
      fragment.append(button);
    }
    this.list.replaceChildren(fragment);
    this.relicButtons = buttons;
  }
}

function toggleSeed(owned: readonly string[], chosen: readonly string[]): string[] {
  return chosen.reduce<string[]>((acc, id) => toggleRelic(acc, owned, id), []);
}
