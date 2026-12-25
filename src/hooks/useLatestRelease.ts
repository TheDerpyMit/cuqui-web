import { useEffect, useState } from 'react';
import { RELEASE_INFO } from '../data/cuquiData';

export interface LiveRelease {
  version: string;
  geckoVersion: string;
  publishedDate: string;
  repoUrl: string;
  releasesUrl: string;
  installerUrl: string;
  installerName: string;
  installerSizeMb: number;
  portableUrl: string;
  portableName: string;
  portableSizeMb: number;
  sha256Url: string;
  workflowsUrl: string;
  issuesUrl: string;
}

const CACHE_KEY = 'cuqui.liveRelease.v2';
const CACHE_TTL_MS = 10 * 60 * 1000;
const INSTALLER_VERSION_RE = /^Cuqui-Setup-win64-(\d+(?:\.\d+){1,3})-\d+\.\d+\.exe$/i;

const FALLBACK_RELEASE: LiveRelease = {
  ...RELEASE_INFO,
  installerName: 'Cuqui-Setup-win64-162.0.2-38.1.exe',
  installerSizeMb: 108,
  portableName: 'Cuqui-Browser-win64.zip',
  portableSizeMb: 158,
};

interface GhAsset {
  name: string;
  size: number;
  browser_download_url: string;
}

interface GhRelease {
  tag_name?: string;
  published_at?: string;
  html_url?: string;
  assets?: GhAsset[];
}

function formatDate(iso?: string): string {
  if (!iso) return FALLBACK_RELEASE.publishedDate;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return FALLBACK_RELEASE.publishedDate;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function useLatestRelease(): LiveRelease {
  const [release, setRelease] = useState<LiveRelease>(() => {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { at: number; data: LiveRelease };
        if (Date.now() - parsed.at < CACHE_TTL_MS && parsed.data?.version) {
          return parsed.data;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return FALLBACK_RELEASE;
  });

  useEffect(() => {
    let active = true;
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { at: number; data: LiveRelease };
        if (Date.now() - parsed.at < CACHE_TTL_MS && parsed.data?.version) {
          return;
        }
      }
    } catch {
      // Ignore
    }

    async function load() {
      const next: LiveRelease = { ...FALLBACK_RELEASE };
      let parsedFromAsset = false;

      const [relRes, verRes] = await Promise.allSettled([
        fetch('https://api.github.com/repos/TheDerpyMit/cuqui/releases?per_page=1', {
          headers: { Accept: 'application/vnd.github+json' },
        }),
        fetch('https://raw.githubusercontent.com/TheDerpyMit/cuqui/main/gecko/VERSION'),
      ]);

      if (relRes.status === 'fulfilled' && relRes.value.ok) {
        const list = (await relRes.value.json()) as GhRelease[];
        const latest = Array.isArray(list) ? list[0] : null;
        if (latest?.tag_name) {
          next.version = latest.tag_name;
          next.publishedDate = formatDate(latest.published_at);
          if (latest.html_url) next.releasesUrl = latest.html_url;

          const assets = latest.assets ?? [];
          const exe = assets.find((a) => a.name.toLowerCase().endsWith('.exe'));
          const zip = assets.find((a) => a.name.toLowerCase().endsWith('.zip'));
          const sha = assets.find((a) => a.name.toLowerCase().includes('sha256'));

          if (exe) {
            next.installerUrl = exe.browser_download_url;
            next.installerName = exe.name;
            next.installerSizeMb = Math.max(1, Math.round(exe.size / (1024 * 1024)));
            const assetVer = INSTALLER_VERSION_RE.exec(exe.name)?.[1];
            if (assetVer) {
              next.geckoVersion = assetVer;
              parsedFromAsset = true;
            }
          }
          if (zip) {
            next.portableUrl = zip.browser_download_url;
            next.portableName = zip.name;
            next.portableSizeMb = Math.max(1, Math.round(zip.size / (1024 * 1024)));
          }
          if (sha) {
            next.sha256Url = sha.browser_download_url;
          }
        }
      }

      if (!parsedFromAsset && verRes.status === 'fulfilled' && verRes.value.ok) {
        const text = await verRes.value.text();
        const match = /^FIREFOX_VERSION\s*=\s*([^\r\n]+)/m.exec(text);
        if (match?.[1]?.trim()) {
          next.geckoVersion = match[1].trim();
        }
      }

      if (!active) return;
      setRelease(next);
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data: next }));
      } catch {
        // Ignore storage quota errors
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return release;
}
