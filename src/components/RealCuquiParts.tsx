import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Cloud,
  CloudRain,
  CloudSnow,
  Download,
  Gauge,
  GripVertical,
  House,
  Layers,
  Maximize2,
  Menu,
  PanelLeft,
  Palette,
  PanelTop,
  Plus,
  Puzzle,
  RotateCw,
  Search,
  Settings,
  SlidersHorizontal,
  UserCircle2,
  Volume2,
  X,
} from 'lucide-react';
import {
  CUQUI_ICON_URL,
  CUQUI_THEMES,
  SPACE_TABS,
  matchBang,
  type CuquiThemeId,
  type SpaceNum,
} from '../data/cuquiData';

/* ==========================================================================
   1. ACTUAL TOP TAB BAR + NAVIGATION BAR + 1 | 2 | 3 SPACES CAPSULE
   ========================================================================== */
export function CuquiChromeBar({
  activeSpace,
  onSelectSpace,
  activeTabTitle,
  urlDisplay,
  onClickTab,
  onOpenQuickSearch,
  highlightSpaces = false,
}: {
  activeSpace: SpaceNum;
  onSelectSpace?: (s: SpaceNum) => void;
  activeTabTitle: string;
  urlDisplay?: string;
  onClickTab?: (tab: 'start' | 'settings') => void;
  onOpenQuickSearch?: () => void;
  highlightSpaces?: boolean;
}) {
  const spaceSet = SPACE_TABS.find((s) => s.id === activeSpace) ?? SPACE_TABS[0];

  return (
    <div className="cq-chrome">
      {/* Top Tab Strip — exact image_2.png / image_6.png */}
      <div className="cq-tabstrip">
        <div className="cq-tabstrip-left">
          <img src={CUQUI_ICON_URL} alt="Cuqui" className="cq-corner-mascot" />

          <button
            type="button"
            className="cq-tab-pill"
            onClick={() => onClickTab?.(activeTabTitle === 'Cuqui Settings' ? 'settings' : 'start')}
          >
            <img src={CUQUI_ICON_URL} alt="" />
            <span className="cq-tab-pill-title">{activeTabTitle}</span>
            <X size={12} style={{ opacity: 0.6, flexShrink: 0 }} />
          </button>

          {spaceSet.tabs.slice(1, 2).map((extra) => (
            <button
              key={extra.id}
              type="button"
              className="cq-tab-inactive"
              data-sleeping={extra.sleeping}
              onClick={() => onClickTab?.(extra.url === 'cuqui://theme' ? 'settings' : 'start')}
            >
              <span className="cq-tab-pill-title">{extra.title}</span>
            </button>
          ))}

          <button
            type="button"
            className="cq-tab-plus"
            aria-label="New tab"
            onClick={() => onClickTab?.('start')}
          >
            <Plus size={14} />
          </button>
        </div>

        <div className="cq-win-controls" aria-hidden="true">
          <button
            type="button"
            className="cq-nav-btn"
            style={{ width: 24, height: 24 }}
            title="Quick Search (Ctrl+K)"
            onClick={onOpenQuickSearch}
          >
            <Search size={13} />
          </button>
          <span className="cq-win-glyph">—</span>
          <span className="cq-win-glyph">□</span>
          <span className="cq-win-glyph">×</span>
        </div>
      </div>

      {/* Navigation Bar — exact image_2.png / image_6.png */}
      <div className="cq-navbar">
        <div className="cq-nav-left">
          <button type="button" className="cq-nav-btn" aria-label="Toggle sidebar">
            <PanelLeft size={14} />
          </button>
          <button type="button" className="cq-nav-btn" data-dim="true" aria-label="Back">
            <ArrowLeft size={14} />
          </button>
          <button type="button" className="cq-nav-btn" data-dim="true" aria-label="Forward">
            <ArrowRight size={14} />
          </button>
          <button type="button" className="cq-nav-btn" aria-label="Reload">
            <RotateCw size={13} />
          </button>
        </div>

        <button
          type="button"
          className="cq-urlbar"
          onClick={onOpenQuickSearch}
          aria-label="Address bar"
        >
          <span className="cq-engine-chip">
            <span style={{ color: '#4285f4' }}>G</span>
            <ChevronDown size={10} style={{ opacity: 0.6 }} />
          </span>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {urlDisplay || 'Search with Google or enter address'}
          </span>
        </button>

        <div className="cq-nav-right">
          {/* Exact 1 | 2 | 3 Spaces capsule */}
          <div
            className="cq-spaces-capsule"
            role="tablist"
            aria-label="Cuqui Spaces"
            style={
              highlightSpaces
                ? {
                    boxShadow: '0 0 0 3px var(--accent-soft), 0 8px 24px rgba(0,0,0,0.18)',
                    borderColor: 'var(--accent)',
                  }
                : undefined
            }
          >
            {([1, 2, 3] as SpaceNum[]).map((num) => (
              <button
                key={num}
                type="button"
                role="tab"
                aria-selected={activeSpace === num}
                data-active={activeSpace === num}
                className="cq-space-num"
                onClick={() => onSelectSpace?.(num)}
              >
                {num}
              </button>
            ))}
          </div>

          <span className="cq-nav-btn" aria-hidden="true">
            <Puzzle size={14} />
          </span>
          <span className="cq-nav-btn" aria-hidden="true">
            <UserCircle2 size={15} />
          </span>
          <span className="cq-nav-btn" aria-hidden="true">
            <Menu size={14} />
          </span>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   2. ACTUAL CALENDAR & WEATHER WIDGETS (exact image_2.png & image_3.png)
   ========================================================================== */
export function CuquiCalendarWidget({ editing = false }: { editing?: boolean }) {
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  return (
    <div className="cq-widget-box" data-editing={editing}>
      {editing && (
        <>
          <span className="cq-widget-dragbar">
            <GripVertical size={10} /> Calendar
          </span>
          <span className="cq-widget-gear">
            <SlidersHorizontal size={10} />
          </span>
          <span className="cq-widget-resize-btn">
            <Maximize2 size={9} />
          </span>
        </>
      )}
      <div className="cq-cal-title">December 2026</div>
      <div className="cq-cal-grid">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <span key={i} className="cq-cal-day-head">
            {d}
          </span>
        ))}
        {/* Dec 1, 2026 starts on Tuesday (column 3) */}
        <span />
        <span />
        {days.map((d) => (
          <span key={d} className={d === 21 ? 'cq-cal-today' : undefined}>
            {d}
          </span>
        ))}
      </div>
    </div>
  );
}

export function CuquiWeatherWidget({ editing = false }: { editing?: boolean }) {
  const forecast = [
    { day: 'Today', icon: 'cloud', hi: '11°', lo: '1°' },
    { day: 'Tue', icon: 'cloud', hi: '7°', lo: '0°' },
    { day: 'Wed', icon: 'rain', hi: '12°', lo: '0°' },
    { day: 'Thu', icon: 'rain', hi: '14°', lo: '12°' },
    { day: 'Fri', icon: 'snow', hi: '13°', lo: '3°' },
  ];
  return (
    <div className="cq-widget-box" data-editing={editing}>
      {editing && (
        <>
          <span className="cq-widget-dragbar">
            <GripVertical size={10} /> Weather
          </span>
          <span className="cq-widget-gear">
            <SlidersHorizontal size={10} />
          </span>
          <span className="cq-widget-resize-btn">
            <Maximize2 size={9} />
          </span>
        </>
      )}
      <div className="cq-weather-top">
        <div>
          <div className="cq-weather-city">New York</div>
          <div className="cq-weather-temp">6°c</div>
        </div>
        <Cloud size={22} strokeWidth={1.6} />
      </div>
      <div className="cq-weather-meta">
        <span>Cloudy</span>
        <span>H:11° L:1°</span>
      </div>
      <div className="cq-weather-days">
        {forecast.map((f) => (
          <div key={f.day} className="cq-weather-day-col">
            <span>{f.day}</span>
            {f.icon === 'rain' ? (
              <CloudRain size={12} />
            ) : f.icon === 'snow' ? (
              <CloudSnow size={12} />
            ) : (
              <Cloud size={12} />
            )}
            <span>{f.hi}</span>
            <span style={{ opacity: 0.65 }}>{f.lo}</span>
          </div>
        ))}
      </div>
      <div className="cq-weather-credit">Open-Meteo</div>
    </div>
  );
}

/* ==========================================================================
   3. ACTUAL START PAGE CENTER (Logo + Search + Shortcuts + Emerson Quote)
   ========================================================================== */
export function CuquiStartCenter({
  editing = false,
  interactiveSearch = true,
}: {
  editing?: boolean;
  interactiveSearch?: boolean;
}) {
  const [query, setQuery] = useState('');
  const bang = query.trim() ? matchBang(query) : null;
  const shortcuts = [
    { glyph: 'G', label: 'GitHub' },
    { glyph: 'Y', label: 'YouTube' },
    { glyph: 'W', label: 'Wikipedia' },
    { glyph: 'M', label: 'MDN Docs' },
    { glyph: 'H', label: 'Helium' },
  ];

  return (
    <div className="cq-center-stack">
      <div className="cq-widget-box" data-editing={editing} style={{ width: '100%' }}>
        {editing && (
          <>
            <span className="cq-widget-dragbar">
              <GripVertical size={10} /> Cuqui
            </span>
            <span className="cq-widget-gear">
              <SlidersHorizontal size={10} />
            </span>
            <span className="cq-widget-resize-btn">
              <Maximize2 size={9} />
            </span>
          </>
        )}
        <h3 className="cq-logo-heading">
          <img src={CUQUI_ICON_URL} alt="" />
          <span>Cuqui</span>
        </h3>
      </div>

      <div className="cq-widget-box" data-editing={editing} style={{ width: '100%', padding: editing ? '30px 10px 10px' : 0 }}>
        {editing && (
          <>
            <span className="cq-widget-dragbar">
              <GripVertical size={10} /> Search
            </span>
            <span className="cq-widget-gear">
              <SlidersHorizontal size={10} />
            </span>
            <span className="cq-widget-resize-btn">
              <Maximize2 size={9} />
            </span>
          </>
        )}
        <div className="cq-start-search">
          <Search size={16} style={{ opacity: 0.72, flexShrink: 0 }} />
          <input
            type="text"
            readOnly={!interactiveSearch}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (bang && e.key === 'Tab' && !e.shiftKey) {
                e.preventDefault();
                setQuery(bang.completion);
              }
            }}
            placeholder="Search the web or enter an address"
            aria-label="Cuqui start page search"
          />
          {bang && (
            <span className="cq-bang-site-badge" style={{ fontSize: 11, padding: '3px 9px' }}>
              {bang.target ? bang.name : `Tab → !${bang.tag}`}
            </span>
          )}
        </div>
      </div>

      <div className="cq-widget-box" data-editing={editing} style={{ width: '100%' }}>
        {editing && (
          <>
            <span className="cq-widget-dragbar">
              <GripVertical size={10} /> Shortcuts
            </span>
            <span className="cq-widget-gear">
              <SlidersHorizontal size={10} />
            </span>
            <span className="cq-widget-resize-btn">
              <Maximize2 size={9} />
            </span>
          </>
        )}
        <div className="cq-shortcuts-row">
          {shortcuts.map((s) => (
            <div key={s.label} className="cq-shortcut-item">
              <span className="cq-shortcut-tile">{s.glyph}</span>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="cq-widget-box" data-editing={editing}>
        {editing && (
          <>
            <span className="cq-widget-dragbar">
              <GripVertical size={10} /> Floating text
            </span>
            <span className="cq-widget-gear">
              <SlidersHorizontal size={10} />
            </span>
            <span className="cq-widget-resize-btn">
              <Maximize2 size={9} />
            </span>
          </>
        )}
        <p className="cq-emerson-quote">
          &ldquo;When it is dark enough, you can see the stars.&rdquo; - Ralph Waldo Emerson
        </p>
      </div>
    </div>
  );
}

/* ==========================================================================
   4. ACTUAL FLOATING CUSTOMIZE PANEL (exact image_3.png)
   ========================================================================== */
export function CuquiCustomizeInspector({ onClose }: { onClose?: () => void }) {
  return (
    <aside className="cq-customize-drawer" aria-label="Customize widgets inspector">
      <div className="cq-drawer-head">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <GripVertical size={13} style={{ opacity: 0.6 }} /> Customize
        </span>
        <button type="button" onClick={onClose} aria-label="Close inspector">
          <X size={14} />
        </button>
      </div>

      <div className="cq-toggle-row">
        <div>
          <strong style={{ display: 'block', fontSize: 12 }}>Free placement</strong>
          <span style={{ fontSize: 10.5, color: 'var(--ink-2)', lineHeight: 1.35, display: 'block', marginTop: 2 }}>
            Align to nearby edges and centers. Hold Shift to move without snapping.
          </span>
        </div>
        <span className="cq-switch" aria-hidden="true">
          <span className="cq-switch-knob" />
        </span>
      </div>

      <div style={{ fontWeight: 600, fontSize: 11.5 }}>▸ Find a widget</div>

      <div className="cq-drawer-field">
        <span>Layout</span>
        <span className="cq-drawer-input" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Cuqui <ChevronDown size={11} />
        </span>
      </div>
      <div className="cq-drawer-field">
        <span>Name</span>
        <span className="cq-drawer-input">Cuqui</span>
      </div>
      <div className="cq-drawer-field">
        <span>Pin layout to this Space</span>
        <input type="checkbox" defaultChecked readOnly style={{ accentColor: 'var(--accent)' }} />
      </div>

      <div className="cq-drawer-btns">
        <span className="cq-drawer-btn">New blank</span>
        <span className="cq-drawer-btn">Save a copy</span>
      </div>

      <div style={{ fontWeight: 600, fontSize: 11.5, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
        Add widget
      </div>
      <div className="cq-add-grid">
        <div className="cq-add-card">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
            <img src={CUQUI_ICON_URL} alt="" style={{ width: 16, height: 16 }} /> Cuqui
          </span>
          <span style={{ color: 'var(--ink-muted)' }}>+ Cuqui</span>
        </div>
        <div className="cq-add-card">
          <span style={{ fontSize: 10, color: 'var(--ink-2)' }}>🔍 Search web</span>
          <span style={{ color: 'var(--ink-muted)' }}>+ Search</span>
        </div>
      </div>
    </aside>
  );
}

/* ==========================================================================
   5. ACTUAL QUICK SEARCH OVERLAY (Ctrl+K — exact image_4.png)
   ========================================================================== */
export function CuquiQuickSearchCard({ onSelectAction }: { onSelectAction?: (action: string) => void }) {
  const [filter, setFilter] = useState('');
  const rows = [
    { id: 'gh1', label: 'Build Cuqui Browser (Gecko + Rust)', hint: 'Other window', kind: 'gh' },
    { id: 'gh2', label: 'Release Cuqui Browser (Windows) · TheDerpyMit/cuqui', hint: 'Other window', kind: 'gh' },
    { id: 'act1', label: 'History', hint: 'Action', kind: 'action' },
    { id: 'act2', label: 'Clear recent history...', hint: 'Action', kind: 'action' },
    { id: 'act3', label: 'Cuqui settings', hint: 'Action', kind: 'action' },
  ].filter((r) => !filter.trim() || r.label.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="cq-quicksearch-card" role="dialog" aria-label="Cuqui Quick Search">
      <div className="cq-qs-input-box">
        <input
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Search Google, websites, tabs and actions"
          aria-label="Search Google, websites, tabs and actions"
        />
      </div>
      {rows.map((row, idx) => (
        <button
          key={row.id}
          type="button"
          className="cq-qs-row"
          data-selected={idx === 0}
          onClick={() => onSelectAction?.(row.id)}
        >
          {row.kind === 'gh' ? (
            <span
              style={{
                width: 17,
                height: 17,
                borderRadius: 99,
                background: 'var(--ink)',
                color: 'var(--bg)',
                display: 'inline-grid',
                placeItems: 'center',
                fontSize: 10,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              GH
            </span>
          ) : (
            <Settings size={16} style={{ opacity: 0.78, flexShrink: 0 }} />
          )}
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.label}</span>
          <span className="cq-qs-hint">{row.hint}</span>
        </button>
      ))}
      <div className="cq-qs-footer">
        <span>↑ ↓ Navigate</span>
        <span>Tab Complete</span>
        <span>Enter Open</span>
        <span>Esc Close</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   6. ACTUAL HELIUM BANG URL BAR BREAKOUT (exact image_5.png!)
   ========================================================================== */
export function CuquiBangBreakout({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  const bang = value.trim() ? matchBang(value) : null;
  const terms = value.replace(/^\s*![^\s]*\s*/, '').trim();

  return (
    <div className="cq-bang-breakout">
      <div className="cq-bang-pill-input">
        <span className="cq-engine-chip">
          <span style={{ color: '#4285f4' }}>G</span>
          <ChevronDown size={11} style={{ opacity: 0.6 }} />
        </span>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (bang && e.key === 'Tab' && !e.shiftKey) {
              e.preventDefault();
              onChange(bang.completion);
            }
          }}
          placeholder="Type !pin doggy pics, !yt jazz, !gh cuqui, or !w astronomy"
          aria-label="Try Helium Bangs in Cuqui address bar"
        />
        <ArrowRight size={15} style={{ opacity: 0.7, flexShrink: 0 }} />
        {bang && (
          <span className="cq-bang-site-badge" role="status">
            {bang.target ? bang.name : `Tab → !${bang.tag} · ${bang.name}`}
          </span>
        )}
      </div>

      <div className="cq-bang-dropdown-row" data-active="true">
        <Search size={14} style={{ opacity: 0.7, flexShrink: 0 }} />
        <span style={{ fontWeight: 500 }}>{value || '!pin doggy pics'}</span>
        <span className="cq-bang-dropdown-meta">
          • {bang ? `Search ${bang.name} (${bang.host})` : 'Search with Google'}
        </span>
      </div>
      <div className="cq-bang-dropdown-row">
        <Search size={14} style={{ opacity: 0.55, flexShrink: 0 }} />
        <span>
          <strong>{terms || 'doggy'}</strong> {bang ? `on ${bang.name}` : 'pics'}
        </span>
      </div>
      <div className="cq-bang-dropdown-row">
        <Search size={14} style={{ opacity: 0.55, flexShrink: 0 }} />
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--ink-muted)' }}>
          {bang?.target ?? 'Press Enter to jump straight via HTTPS · Zero search proxy'}
        </span>
      </div>
    </div>
  );
}

/* ==========================================================================
   7. ACTUAL CUQUI SETTINGS -> APPEARANCE VIEW (exact image_6.png!)
   Clicking any theme here changes the ENTIRE WEBSITE'S THEME live!
   ========================================================================== */
export function CuquiSettingsAppearance({
  themeId,
  onSelectTheme,
}: {
  themeId: CuquiThemeId;
  onSelectTheme: (id: CuquiThemeId) => void;
}) {
  const coreThemes = CUQUI_THEMES.filter((t) => !t.character);
  const charThemes = CUQUI_THEMES.filter((t) => t.character);

  const navItems = [
    { label: 'Appearance', icon: Palette, active: true, group: 'Personalization' },
    { label: 'Layout & window', icon: PanelTop, active: false, group: 'Personalization' },
    { label: 'New tab', icon: House, active: false, group: 'Personalization' },
    { label: 'Spaces', icon: Layers, active: false, group: 'Personalization' },
    { label: 'Sounds', icon: Volume2, active: false, group: 'Personalization' },
    { label: 'Performance', icon: Gauge, active: false, group: 'Browser' },
    { label: 'Updates', icon: Download, active: false, group: 'Browser' },
    { label: 'General & privacy', icon: Settings, active: false, group: 'Browser' },
  ];

  return (
    <div className="cq-settings-layout">
      <aside className="cq-settings-sidebar">
        <div className="cq-settings-brand">
          <img src={CUQUI_ICON_URL} alt="" />
          <span>
            <strong>Cuqui</strong> Settings
          </span>
        </div>

        <div>
          <span className="cq-settings-group-label">Personalization</span>
          {navItems
            .filter((n) => n.group === 'Personalization')
            .map((item) => (
              <div key={item.label} className="cq-settings-nav-item" data-active={item.active}>
                <item.icon size={14} strokeWidth={1.7} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.active && <ChevronRight size={12} />}
              </div>
            ))}
        </div>

        <div>
          <span className="cq-settings-group-label">Browser</span>
          {navItems
            .filter((n) => n.group === 'Browser')
            .map((item) => (
              <div key={item.label} className="cq-settings-nav-item">
                <item.icon size={14} strokeWidth={1.7} />
                <span>{item.label}</span>
              </div>
            ))}
        </div>

        <div className="cq-settings-footer">
          <span className="cq-engine-dot" />
          <div>
            <strong style={{ display: 'block', fontSize: 11.5 }}>Cuqui Browser</strong>
            <span style={{ fontSize: 10, color: 'var(--ink-muted)' }}>Native engine loaded</span>
          </div>
        </div>
      </aside>

      <div className="cq-settings-main">
        <h3 className="cq-settings-script-h1">Appearance</h3>

        <div className="cq-settings-card-row">
          <span>Manage Firefox themes</span>
          <ArrowUpRight size={14} style={{ color: 'var(--accent)' }} />
        </div>

        <div className="cq-settings-card-row" data-tint="true">
          <div>
            <strong style={{ display: 'block', fontSize: 12 }}>Use Cuqui theme throughout</strong>
            <span style={{ fontSize: 10.5, color: 'var(--ink-2)' }}>
              Apply Cuqui colors across browser controls and internal pages—and right here on this website.
            </span>
          </div>
          <span className="cq-switch" aria-hidden="true">
            <span className="cq-switch-knob" />
          </span>
        </div>

        <div className="cq-settings-themes-grid" role="group" aria-label="Select Cuqui theme">
          {coreThemes.map((t) => {
            const active = t.id === themeId;
            return (
              <button
                key={t.id}
                type="button"
                className="cq-theme-swatch-btn"
                data-active={active}
                onClick={() => onSelectTheme(t.id)}
              >
                <span className="cq-theme-mini" style={{ background: t.previewBg }}>
                  <span style={{ background: t.previewSidebar }} />
                  <span style={{ background: t.previewViewport }} />
                  {active && (
                    <Check
                      size={13}
                      style={{ position: 'absolute', right: 6, bottom: 5, color: t.previewInk }}
                    />
                  )}
                </span>
                <span>{t.shortName}</span>
              </button>
            );
          })}
        </div>

        <div className="cq-char-divider">Character themes</div>
        <div className="cq-char-grid">
          {charThemes.map((t) => {
            const active = t.id === themeId;
            return (
              <button
                key={t.id}
                type="button"
                className="cq-theme-swatch-btn"
                data-active={active}
                onClick={() => onSelectTheme(t.id)}
              >
                <span className="cq-theme-mini" style={{ background: t.previewBg }}>
                  <span style={{ background: t.previewSidebar }} />
                  <span style={{ background: t.previewViewport }} />
                  {active && (
                    <Check
                      size={13}
                      style={{ position: 'absolute', right: 6, bottom: 5, color: t.previewInk }}
                    />
                  )}
                </span>
                <span>{t.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
