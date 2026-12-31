import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-condensed/latin-800-italic.css';
import '@fontsource/noto-sans-myanmar/myanmar-400.css';
import '@fontsource/noto-sans-myanmar/myanmar-900.css';
import './styles/base.css';
import './styles/quick.css';
import { sound } from './audio';
import { quickView } from './quick';
import * as router from './router';
import type { Stage } from './stage';
import { applyTheme } from './theme';

applyTheme();
const app = document.getElementById('app')!;
let stage: Stage | null = null;
let quick: HTMLElement | null = null;
let booting = false;

function showQuick() {
  quick ??= quickView(() => router.open({ screen: 'menu' }));
  if (stage) stage.root.hidden = true;
  app.querySelector('.entry')?.setAttribute('hidden', '');
  if (!quick.isConnected) {
    app.append(quick);
    sound.duck(true); // Quick View never plays music
    scrollTo(0, 0);
  }
  document.documentElement.classList.add('is-quick');
  document.title = 'Kyal Sin Min Khant (Owen) · Quick view';
}
function hideQuick() {
  if (!quick?.isConnected) return;
  quick.remove();
  document.documentElement.classList.remove('is-quick');
  app.querySelector('.entry')?.removeAttribute('hidden');
  sound.duck(false);
}

/** The comic is only downloaded when someone opens it. */
async function boot() {
  booting = true;
  const [{ Stage }, { loading, opening }] = await Promise.all([import('./stage'), import('./entry'), import('./styles/comic.css')]);
  await loading(app);
  stage = new Stage(app);
  const r = router.current();
  if (r.screen === 'quick') { await stage.show({ screen: 'menu' }, 'cut'); stage.root.hidden = true; }
  else {
    await stage.show(r, 'cut');
    if (r.screen === 'menu') opening(stage.root, stage.menu.el, stage.v);
  }
  stage.live = true;
  booting = false;
  setTimeout(() => void stage!.warm(), 1900);
}

router.listen((r) => {
  if (r.screen === 'quick') { showQuick(); return; }
  const cameFromQuick = !!quick?.isConnected;
  hideQuick();
  if (stage) { stage.root.hidden = false; void stage.show(r, cameFromQuick ? 'cut' : 'move'); }
  else if (!booting) void boot();
});
if (router.current().screen === 'quick') showQuick();
else void boot();
