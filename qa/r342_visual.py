"""R342 browser checks against the shipped app and its normal render paths."""
import argparse
import json
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from run_qa import dismiss, open_page, register, seed, tab

THEMES = [
    'ink', 'obsidian', 'midnight', 'amethyst', 'crimson-red',
    'emerald-green', 'royal-gold', 'glacier',
]
LEGACY = ['cyber', 'cursed', 'emerald', 'crimson']
SCALES = ['small', 'normal', 'large']
SHOP = {
    'id': ('Cari item atau hadiah…', 'ramuan', 'bingkai', 'perlengkapan', 'Persiapkan', 'Pilih tantangan'),
    'en': ('Search items or rewards…', 'recovery potion', 'portrait', 'equipment', 'Prepare', 'Choose your own'),
    'ja': ('アイテムや報酬を検索…', '回復ポーション', 'フレーム', '装備', '次の挑戦', '自分の挑戦'),
}


def wardrobe(page, out):
    page.evaluate("""() => {
      const p = gameState.player;
      p.name = 'Alexandria Hunter of the Frostbound National Vanguard';
      p.level = 100; p.stats = {STR: 85, INT: 85, WIS: 85, CHR: 85};
      renderAll();
    }""")
    expect(page.locator('#player-rank-badge')).to_have_text('National')
    out_counts = {}
    for scale in SCALES:
        page.evaluate('(scale) => setAppFontScale(scale)', scale)
        result = page.evaluate("""() => {
          const v = V7Raid.state(), equipped = v.cosmetics.equipped;
          const catalog = V7Raid.cosmeticCatalog;
          const original = {...equipped};
          const ids = Object.fromEntries(['frames','auras','weapons','fingerprints']
              .map(kind => [kind, catalog.filter(i => i.kind === kind).map(i => i.id)]));
          for (const [kind,items] of Object.entries(ids)) v.cosmetics.owned[kind] = items;
          equipped.weapon = ids.weapons[0];
          equipped.fingerprint = ids.fingerprints[0];
          const one = sel => document.querySelector(sel);
          const frameSelector = '#player-portrait-btn > .v973-layer-frame';
          const box = el => el.getBoundingClientRect();
          const photo = one('#player-portrait-render'), portrait = one('#player-portrait-btn');
          const fields = ['#player-name-display','.r3-profile-name button','.r3-profile-job',
                          '#player-rank-badge','.r3-profile-level'].map(one);
          const arena = one('#v7-hunter-silhouette');
          if (!arena) throw Error('Weekly Boss Hunter silhouette missing');
          equipped.frame = null;
          V7Raid.applyCosmetics();
          const size = box(photo);
          const baseFingerprint = one('#btn-fingerprint-auth .v973-layer-scanner')?.dataset.item;
          const baseWeapon = arena.querySelector('.v971-weapon').innerHTML;
          if (!baseFingerprint || !baseWeapon) throw Error('Equipment fixture did not render');
          const overlaps = (a,b) => a.x < b.right && a.right > b.x && a.y < b.bottom && a.bottom > b.y;
          for (const id of ids.frames) {
            equipped.frame = id;
            V7Raid.applyCosmetics();
            const frame = one(frameSelector), photoRect = box(photo);
            if (frame?.dataset.item !== id || fields.some(el => overlaps(box(frame),box(el))) ||
                photoRect.width !== size.width || photoRect.height !== size.height ||
                getComputedStyle(photo).transform !== 'none' ||
                Number(getComputedStyle(photo).zIndex) <= Number(getComputedStyle(frame).zIndex))
              throw Error('Avatar Safe Zone: '+id);
            for (const el of [portrait, ...fields]) {
              const r = box(el);
              if (!r.width || r.right > innerWidth + 1) throw Error('Status overflow: '+id);
            }
            if (one('#btn-fingerprint-auth .v973-layer-scanner')?.dataset.item !== baseFingerprint ||
                one('#btn-fingerprint-auth .v973-layer-frame') ||
                arena.querySelector('.v971-weapon').innerHTML !== baseWeapon)
              throw Error('Changing the frame affected another slot: '+id);
          }
          const frame = equipped.frame;
          for (const id of ids.auras) {
            equipped.aura = id;
            V7Raid.applyCosmetics();
            if (arena.querySelector('.v973-layer-aura')?.dataset.item !== id ||
                one('#player-portrait-btn .v973-layer-aura') ||
                one(frameSelector)?.dataset.item !== frame ||
                one('#btn-fingerprint-auth .v973-layer-scanner')?.dataset.item !== baseFingerprint ||
                arena.querySelector('.v971-weapon').innerHTML !== baseWeapon)
              throw Error('Changing the aura affected another slot: '+id);
          }
          Object.assign(equipped,original,{frame:'v871_gold_frames_2'});
          V7Raid.applyCosmetics();
          return {frames:ids.frames.length, auras:ids.auras.length};
        }""")
        out_counts[scale] = result
        page.screenshot(path=out / f'status-glacial-{scale}.png')
    return out_counts


def shop_and_lore(page, out):
    for lang, (hint, potion, frame, equipment, intro, shadow_hint) in SHOP.items():
        page.evaluate('(lang) => setAppLanguage(lang, true)', lang)
        tab(page, 'shop')
        search = page.locator('#shop-search-input')
        expect(search).to_have_attribute('placeholder', hint)
        expect(search).to_have_accessible_name(hint)
        expect(page.locator('[data-shop-page=store] h2')).to_have_text('System Shop')
        expect(page.locator('[data-r3-text=shopIntro]')).to_contain_text(intro)
        assert search.bounding_box()['width'] >= 270
        for summary in page.locator('#tab-shop details > summary:has(.r335-shop-caption)').all():
            fold = summary.locator('..')
            if fold.evaluate('e=>e.open'):
                summary.click()
            expect(summary.locator('.r335-shop-caption')).to_be_visible()
        page.locator('[data-shop-page=store] .ma-page-heading').evaluate(
            "el => el.scrollIntoView({block:'start', behavior:'instant'})")
        page.screenshot(path=out / f'shop-{lang}.png')
        search.fill(potion)
        expect(page.locator('[data-r334-item=s1]')).to_be_visible()
        search.fill(equipment)
        expect(page.locator('#armory-relic-list .ma-store-row').first).to_be_visible()
        search.fill(frame)
        expect(page.locator('#shop-cosmetic-matches')).to_be_visible()
        page.locator('#tab-shop [data-r3-route=cosmetics]').click()
        expect(search).to_have_value(frame)
        expect(page.locator('[data-cosmetic-preview=v871_gold_frames_2]')).to_be_visible()
        page.locator('[data-cosmetic-preview=v871_gold_frames_2]').click()
        expect(page.locator('#v7-cosmetic-preview-overlay .v973-portrait svg[data-design=v871_gold_frames_2]')).to_be_visible()
        if lang == 'id':
            page.screenshot(path=out / 'glacial-frame.png')
        page.keyboard.press('Escape')
        page.locator('#btn-clear-shop-search').click()
        expect(search).to_have_value('')
        page.locator('#nav-dungeon').click()
        page.locator('#dungeon-subtab-shadow').click()
        expect(page.locator('#dungeon-mode-shadow h2')).to_have_text('Shadow Conquest')
        expect(page.locator('#dungeon-mode-shadow .r340b-feature-guide')).to_have_count(0)
        expect(page.locator('.r331-shadow-empty p')).to_contain_text(shadow_hint)
        if lang == 'id':
            page.screenshot(path=out / 'shadow-conquest.png')
    page.evaluate("""() => {
      setAppLanguage('id', true);
      const id = V7Raid.roster[0].id;
      V7Raid.state().archive['2025-01-06'] = {bossId:id, won:true};
      V7Raid.openBossStory(id);
    }""")
    chapters = page.locator('.v7-story-chapter')
    expect(chapters).to_have_count(4)
    expect(page.locator('.v7-story-locked')).to_have_count(2)
    titles = chapters.locator('h4').all_text_contents()
    assert len(set(titles)) == 4 and all(t.strip() for t in titles), titles
    assert all(chapter.evaluate("el => parseFloat(getComputedStyle(el).borderTopWidth) > 0")
               for chapter in chapters.all())
    chapters.first.evaluate("el => el.scrollIntoView({block:'start', behavior:'instant'})")
    page.screenshot(path=out / 'boss-lore.png')
    page.keyboard.press('Escape')


def palettes_and_quests(page, out):
    page.evaluate("gameState.player.name='QA Hunter'; renderAll(); document.querySelector('main.r3-main').scrollTop=0; window.scrollTo(0,0)")
    backgrounds = {}
    for mode in ['dark', 'light']:
        page.evaluate('(mode) => v94SetMode(mode)', mode)
        for theme in LEGACY + THEMES:
            assert page.evaluate('(theme) => setAppTheme(theme)', theme)
            expect(page.locator('html')).to_have_attribute('data-theme', theme)
            palette = page.evaluate("""() => {
              const style = getComputedStyle(document.documentElement);
              return ['bg','panel','accent'].map(k => style.getPropertyValue('--r3-'+k).trim());
            }""")
            assert all(palette)
            backgrounds[mode, theme] = palette
            if mode == 'dark' and theme in THEMES:
                page.screenshot(path=out / f'theme-{theme}.png')
        assert len({tuple(backgrounds[mode,t]) for t in LEGACY + THEMES}) == 12
    page.locator('#btn-font-settings').click()
    page.locator('[data-r337-page=appearance]').click()
    expect(page.locator('#font-settings-modal [data-theme-choice=glacier]')).to_have_attribute('aria-pressed', 'true')
    page.screenshot(path=out / 'themes-light-ja.png')
    page.evaluate('closeFontSettingsModal()')
    page.evaluate("""() => {
      const categories = ['STR','INT','WIS','CHR'];
      const available = gameState.quests.filter(q => q.category==='Daily Quest').slice(0,4);
      available.forEach((q,i) => { q.stat=categories[i]; });
      renderAll();
    }""")
    tab(page, 'quests')
    for mode in ['dark', 'light']:
        page.evaluate('(mode) => v94SetMode(mode)', mode)
        colors = page.locator('.r340-quest-card').evaluate_all("""cards => {
          const colors = {};
          for (const card of cards) {
            const line = getComputedStyle(card,'::before').backgroundColor;
            const badge = getComputedStyle(card.querySelector('.r3-quest-attribute')).color;
            const xp = getComputedStyle(card.querySelector('.r331-stat-reward')).color;
            if (line !== badge || line !== xp) throw Error([card.dataset.questAttribute,line,badge,xp]);
            colors[card.dataset.questAttribute] = line;
          }
          return colors;
        }""")
        assert set(colors) == {'STR', 'INT', 'WIS', 'CHR'} and len(set(colors.values())) == 4, colors
        if mode == 'dark':
            page.screenshot(path=out / 'quest-attributes.png')
    page.evaluate("setAppTheme('glacier')")
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('html')).to_have_attribute('data-theme', 'glacier')
    expect(page.locator('html')).to_have_attribute('data-mode', 'light')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('url')
    parser.add_argument('--browser-executable')
    parser.add_argument('--output', type=Path, default=Path('qa-report/r342-visual'))
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    results = {}
    with sync_playwright() as pw:
        opts = {'executable_path': args.browser_executable} if args.browser_executable else {}
        browser = pw.chromium.launch(**opts)
        for width, height in [(320,640), (360,800), (412,915)]:
            out = args.output / str(width)
            out.mkdir(exist_ok=True)
            context = browser.new_context(viewport={'width':width,'height':height}, timezone_id='Asia/Jakarta', reduced_motion='reduce')
            page = context.new_page()
            page.set_default_timeout(7000)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            open_page(page,args.url,out)
            register(page,'id' if width != 412 else 'ja',out)
            seed(page,'id' if width != 412 else 'ja','normal')
            dismiss(page)
            page.evaluate('V7Raid.render()')
            results[width] = wardrobe(page,out)
            if width == 320:
                shop_and_lore(page,out)
                page.evaluate("R3Navigation.openShopPage('cosmetics'); V7Raid.previewCosmetic('fp_gold_rune')")
                expect(page.locator('.identity-gate-trial .gate-ring')).to_be_visible()
                expect(page.locator('.identity-gate-trial .gate-corners')).to_have_count(0)
                expect(page.locator('.identity-gate-trial h1')).to_have_text('SYSTEM RPG')
                page.screenshot(path=out / 'fingerprint.png')
                page.keyboard.press('Escape')
            if width == 412:
                palettes_and_quests(page,out)
            assert not errors, errors
            context.close()
            print(width, results[width], flush=True)
        browser.close()
    (args.output / 'results.json').write_text(json.dumps(results,indent=2))


if __name__ == '__main__':
    main()
