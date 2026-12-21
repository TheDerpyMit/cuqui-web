import cuquiIconUrl from '../assets/cuqui-icon.png';

export const CUQUI_ICON_URL = cuquiIconUrl;

export type CuquiThemeId =
  | 'midnight-atlas'
  | 'hearth-espresso'
  | 'morning-cuqui'
  | 'meadow-collar'
  | 'violet-night'
  | 'deep-tide'
  | 'peach-bloom'
  | 'blue-mist'
  | 'subaru-ember'
  | 'astolfo-blossom'
  | 'alya'
  | 'astolfo-white';

export type ShaderMood = 'calm-mesh' | 'tactile-grain' | 'fluid-warp';
export type SpaceNum = 1 | 2 | 3;

export interface CuquiThemeMeta {
  id: CuquiThemeId;
  name: string;
  shortName: string;
  subtitle: string;
  mode: 'Dark' | 'Light';
  character?: boolean;
  previewBg: string;
  previewSidebar: string;
  previewViewport: string;
  previewInk: string;
  accent: string;
  meshColors: [string, string, string, string];
  swatches: [string, string, string, string];
}

// All 12 real Cuqui themes from webui/src/data/themes.ts (matching Settings -> Appearance)
export const CUQUI_THEMES: CuquiThemeMeta[] = [
  {
    id: 'midnight-atlas',
    name: 'Midnight Atlas',
    shortName: 'Atlas',
    subtitle: 'Oceanic dark glass',
    mode: 'Dark',
    previewBg: 'linear-gradient(135deg, #141f38 0%, #303f6a 100%)',
    previewSidebar: '#192644',
    previewViewport: '#0d1426',
    previewInk: '#f6efe7',
    accent: '#da9a63',
    meshColors: ['#0B1120', '#17223B', '#303F6A', '#DA9A63'],
    swatches: ['#0B1120', '#303F6A', '#DA9A63', '#889887'],
  },
  {
    id: 'hearth-espresso',
    name: 'Hearth Espresso',
    shortName: 'Espresso',
    subtitle: 'Warm roasted cocoa',
    mode: 'Dark',
    previewBg: 'linear-gradient(135deg, #1c120e 0%, #4e352d 100%)',
    previewSidebar: '#33211b',
    previewViewport: '#180f0c',
    previewInk: '#fbf3ea',
    accent: '#da9a63',
    meshColors: ['#140D0A', '#281A15', '#674337', '#DA9A63'],
    swatches: ['#140D0A', '#4E352D', '#DA9A63', '#D69B78'],
  },
  {
    id: 'morning-cuqui',
    name: 'Morning Cuqui',
    shortName: 'Morning',
    subtitle: 'Sunlit cream parchment',
    mode: 'Light',
    previewBg: 'linear-gradient(135deg, #faf4ec 0%, #ead7c0 100%)',
    previewSidebar: '#f2e8db',
    previewViewport: '#fffcf8',
    previewInk: '#222e4f',
    accent: '#b4754c',
    meshColors: ['#FAF4EC', '#F1E3D2', '#E5CEB3', '#D8E1D7'],
    swatches: ['#FAF4EC', '#E5CEB3', '#B4754C', '#5A745C'],
  },
  {
    id: 'meadow-collar',
    name: 'Meadow & Collar',
    shortName: 'Meadow',
    subtitle: 'Botanical sage & wisteria',
    mode: 'Light',
    previewBg: 'linear-gradient(135deg, #edf3ed 0%, #d2e0d2 100%)',
    previewSidebar: '#e2ece2',
    previewViewport: '#fcfefc',
    previewInk: '#23304d',
    accent: '#7d4b86',
    meshColors: ['#EDF3ED', '#DCE6DC', '#C8D7C8', '#E6D9EA'],
    swatches: ['#EDF3ED', '#C8D7C8', '#7D4B86', '#527356'],
  },
  {
    id: 'violet-night',
    name: 'Violet Night',
    shortName: 'Violet',
    subtitle: 'Deep violet and lilac',
    mode: 'Dark',
    previewBg: 'linear-gradient(135deg, #161126, #493267)',
    previewSidebar: '#2e2148',
    previewViewport: '#1c152e',
    previewInk: '#f8f0ff',
    accent: '#d3b0ff',
    meshColors: ['#161126', '#251B3B', '#493267', '#2E2148'],
    swatches: ['#161126', '#493267', '#D3B0FF', '#F8F0FF'],
  },
  {
    id: 'deep-tide',
    name: 'Deep Tide',
    shortName: 'Tide',
    subtitle: 'Deep teal & sea glass',
    mode: 'Dark',
    previewBg: 'linear-gradient(135deg, #091c20, #24565a)',
    previewSidebar: '#193c42',
    previewViewport: '#10262b',
    previewInk: '#eafbf7',
    accent: '#81dfc9',
    meshColors: ['#091C20', '#112E34', '#24565A', '#193C42'],
    swatches: ['#091C20', '#24565A', '#81DFC9', '#EAFBF7'],
  },
  {
    id: 'peach-bloom',
    name: 'Peach Bloom',
    shortName: 'Peach',
    subtitle: 'Soft peach & coral',
    mode: 'Light',
    previewBg: 'linear-gradient(135deg, #fff3ec, #f6beaa)',
    previewSidebar: '#f9d9cc',
    previewViewport: '#fffaf6',
    previewInk: '#40251f',
    accent: '#9b4237',
    meshColors: ['#FFF3EC', '#FADED1', '#F6BEAA', '#F9D9CC'],
    swatches: ['#FFF3EC', '#F6BEAA', '#9B4237', '#40251F'],
  },
  {
    id: 'blue-mist',
    name: 'Blue Mist',
    shortName: 'Mist',
    subtitle: 'Pale blue & slate',
    mode: 'Light',
    previewBg: 'linear-gradient(135deg, #eff6fd, #bed4ef)',
    previewSidebar: '#d5e5f6',
    previewViewport: '#fafcff',
    previewInk: '#182b44',
    accent: '#315f9b',
    meshColors: ['#EFF6FD', '#DCE9F8', '#BED4EF', '#D5E5F6'],
    swatches: ['#EFF6FD', '#BED4EF', '#315F9B', '#182B44'],
  },
  {
    id: 'subaru-ember',
    name: 'Subaru Ember',
    shortName: 'Subaru Ember',
    subtitle: 'Charcoal & tracksuit orange',
    mode: 'Dark',
    character: true,
    previewBg: 'linear-gradient(135deg, #141419, #41414b)',
    previewSidebar: '#23232b',
    previewViewport: '#19191f',
    previewInk: '#f4f2f5',
    accent: '#ffad52',
    meshColors: ['#141419', '#23232D', '#444451', '#B3632D'],
    swatches: ['#141419', '#34343E', '#FFAD52', '#F4F2F5'],
  },
  {
    id: 'astolfo-blossom',
    name: 'Astolfo Blossom',
    shortName: 'Astolfo Blossom',
    subtitle: 'Rose pink & soft blush',
    mode: 'Light',
    character: true,
    previewBg: 'linear-gradient(135deg, #fff0f5, #f19aae)',
    previewSidebar: '#f7c2d3',
    previewViewport: '#fff7fb',
    previewInk: '#462335',
    accent: '#943655',
    meshColors: ['#FFF0F5', '#F9CDDA', '#F19AAE', '#F7C2D3'],
    swatches: ['#FFF0F5', '#F19AAE', '#943655', '#462335'],
  },
  {
    id: 'alya',
    name: 'Alya',
    shortName: 'Alya',
    subtitle: 'Soft pink & pearlescent silver',
    mode: 'Light',
    character: true,
    previewBg: 'linear-gradient(135deg, #fff2f6, #e6afc8)',
    previewSidebar: '#f4d6e3',
    previewViewport: '#fffafc',
    previewInk: '#40251f',
    accent: '#a34270',
    meshColors: ['#FFF2F6', '#F3D4E2', '#E6AFC8', '#F4D6E3'],
    swatches: ['#FFF2F6', '#E6AFC8', '#A34270', '#40251F'],
  },
  {
    id: 'astolfo-white',
    name: 'Astolfo White',
    shortName: 'Astolfo White',
    subtitle: 'Clean white & rose accent',
    mode: 'Light',
    character: true,
    previewBg: 'linear-gradient(135deg, #ffffff, #f1dfe7)',
    previewSidebar: '#fbf8fa',
    previewViewport: '#ffffff',
    previewInk: '#462335',
    accent: '#943655',
    meshColors: ['#FFFFFF', '#F7F3F5', '#F1DFE7', '#FBF8FA'],
    swatches: ['#FFFFFF', '#F1DFE7', '#943655', '#462335'],
  },
];

export interface SpaceTabSet {
  id: SpaceNum;
  name: string;
  tabs: { id: string; title: string; url: string; sleeping?: boolean; playing?: boolean }[];
}

export const SPACE_TABS: SpaceTabSet[] = [
  {
    id: 1,
    name: 'Personal',
    tabs: [
      { id: 't1', title: 'Start Page', url: 'cuqui://start' },
      { id: 't2', title: 'Late Night Radio', url: 'music.stream', playing: true },
      { id: 't3', title: 'Wikipedia — Atmospheric Optics', url: 'wikipedia.org', sleeping: true },
    ],
  },
  {
    id: 2,
    name: 'Studio',
    tabs: [
      { id: 's1', title: 'Cuqui Settings', url: 'cuqui://theme' },
      { id: 's2', title: 'Build Cuqui Browser (Gecko + Rust)', url: 'github.com/TheDerpyMit/cuqui' },
      { id: 's3', title: 'MDN — CSS backdrop-filter', url: 'developer.mozilla.org' },
    ],
  },
  {
    id: 3,
    name: 'Research',
    tabs: [
      { id: 'r1', title: 'Start Page', url: 'cuqui://start' },
      { id: 'r2', title: 'Helium Bang Catalog', url: 'helium.computer/bangs' },
      { id: 'r3', title: 'arXiv — Perceptual Color Spaces', url: 'arxiv.org', sleeping: true },
    ],
  },
];

// Genuine HTTPS search bangs from Cuqui's bundled Helium catalog (CuquiBangData.sys.mjs)
export const HELIUM_BANGS: [string, string[], string][] = [
  ['Pinterest', ['pin', 'pinterest'], 'https://www.pinterest.com/search/pins/?q={searchTerms}'],
  ['YouTube', ['yt', 'youtube'], 'https://www.youtube.com/results?search_query={searchTerms}'],
  ['GitHub', ['gh', 'git', 'github'], 'https://github.com/search?q={searchTerms}'],
  ['Wikipedia', ['w', 'wi', 'wk', 'wiki'], 'https://wikipedia.org/w/index.php?search={searchTerms}'],
  ['MDN Web Docs', ['mdn', 'mdc', 'javascript'], 'https://developer.mozilla.org/search?q={searchTerms}'],
  ['Google', ['g', 'goog', 'google'], 'https://www.google.com/search?q={searchTerms}'],
  ['DuckDuckGo', ['ddg', 'duckduckgo'], 'https://duckduckgo.com/?q={searchTerms}'],
  ['Kagi', ['k', 'kagi'], 'https://kagi.com/search?q={searchTerms}'],
  ['npm', ['npm', 'npmjs'], 'https://www.npmjs.com/search?q={searchTerms}'],
  ['Cargo', ['crates', 'cargo'], 'https://crates.io/search?q={searchTerms}'],
  ['RustDocs', ['rust', 'rustdoc'], 'https://doc.rust-lang.org/std/?search={searchTerms}'],
  ['Reddit', ['r', 'reddit'], 'https://www.reddit.com/search?q={searchTerms}'],
  ['StackOverflow', ['so', 'stack'], 'https://stackoverflow.com/search?q={searchTerms}'],
  ['Hacker News', ['hn', 'hnsearch'], 'https://hn.algolia.com/?q={searchTerms}'],
  ['arXiv.org', ['arxiv', 'arx'], 'https://arxiv.org/search?query={searchTerms}&searchtype=all'],
  ['Python 3 Docs', ['py', 'python'], 'https://docs.python.org/3/search.html?q={searchTerms}'],
  ['ArchLinux Wiki', ['arch'], 'https://wiki.archlinux.org/index.php?title=Special:Search&search={searchTerms}&go=Go'],
  ['NixOS Wiki', ['nix', 'nixos'], 'https://wiki.nixos.org/w/index.php?search={searchTerms}'],
  ['Wolfram Alpha', ['wa'], 'https://wolframalpha.com/input?i={searchTerms}'],
  ['Merriam-Webster', ['mw', 'dict'], 'https://www.merriam-webster.com/dictionary/{searchTerms}'],
  ['Steam', ['steam'], 'https://store.steampowered.com/search/?term={searchTerms}'],
  ['ProtonDB', ['proton', 'protondb'], 'https://www.protondb.com/search?q={searchTerms}'],
  ['IMDB', ['imdb'], 'https://www.imdb.com/find?s=all&q={searchTerms}'],
  ['Amazon.com', ['a', 'amz'], 'https://www.amazon.com/s?k={searchTerms}'],
  ['Unsplash', ['unsplash'], 'https://unsplash.com/search?keyword={searchTerms}'],
];

export interface BangMatch {
  tag: string;
  name: string;
  host: string;
  completion: string;
  target: string | null;
}

const bangMap = new Map<string, { name: string; template: string }>();
for (const [name, tags, template] of HELIUM_BANGS) {
  for (const tag of tags) bangMap.set(tag.toLowerCase(), { name, template });
}

// Exact matchBang prefix-matching algorithm from gecko/overlay/browser/components/cuqui/CuquiBangs.sys.mjs
export function matchBang(input: string): BangMatch | null {
  const match = /^\s*!([^\s]*)(?:\s+([\s\S]*))?$/.exec(input);
  if (!match) return null;
  const typed = match[1].toLowerCase();
  const terms = match[2]?.trim() || '';
  let tag = typed;
  if (!typed) {
    tag = 'g';
  } else if (!bangMap.has(tag)) {
    tag = '';
    for (const candidate of bangMap.keys()) {
      if (candidate.startsWith(typed) && (!tag || candidate.length < tag.length)) {
        tag = candidate;
        if (tag.length === typed.length + 1) break;
      }
    }
  }
  if (!tag) return null;
  const entry = bangMap.get(tag);
  if (!entry) return null;
  try {
    const url = new URL(entry.template.replaceAll('{searchTerms}', encodeURIComponent(terms)));
    if (url.protocol !== 'https:') return null;
    return {
      tag,
      name: entry.name,
      host: url.hostname,
      completion: '!' + tag + ' ' + terms,
      target: tag === typed ? (terms ? url.href : url.origin + '/') : null,
    };
  } catch {
    return null;
  }
}

export const RELEASE_INFO = {
  version: 'v0.2.3-alpha',
  geckoVersion: '162.0',
  publishedDate: 'Dec 20, 2026',
  repoUrl: 'https://github.com/TheDerpyMit/cuqui',
  releasesUrl: 'https://github.com/TheDerpyMit/cuqui/releases/tag/v0.2.3-alpha',
  installerUrl:
    'https://github.com/TheDerpyMit/cuqui/releases/download/v0.2.3-alpha/Cuqui-Setup-win64-162.0.1-24.1.exe',
  portableUrl:
    'https://github.com/TheDerpyMit/cuqui/releases/download/v0.2.3-alpha/Cuqui-Browser-win64.zip',
  sha256Url:
    'https://github.com/TheDerpyMit/cuqui/releases/download/v0.2.3-alpha/SHA256SUMS.txt',
  workflowsUrl: 'https://github.com/TheDerpyMit/cuqui/actions/workflows/build-gecko.yml',
  issuesUrl: 'https://github.com/TheDerpyMit/cuqui/issues/new',
};

export function getThemeMeta(id: CuquiThemeId): CuquiThemeMeta {
  return CUQUI_THEMES.find((t) => t.id === id) ?? CUQUI_THEMES[2];
}
