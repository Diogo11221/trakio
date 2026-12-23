import type { EdgeInsets } from 'react-native-safe-area-context';

/** What the browser reports for one env(safe-area-inset-*) value, in CSS pixels. */
function envInset(side: 'top' | 'bottom'): number {
  const probe = document.createElement('div');
  probe.style.cssText = `position:fixed;visibility:hidden;padding-${side}:env(safe-area-inset-${side})`;
  document.body.appendChild(probe);
  const value = parseFloat(getComputedStyle(probe).getPropertyValue(`padding-${side}`)) || 0;
  probe.remove();
  return value;
}

/**
 * Screen measurements for the hidden diagnostic on Perfil (long press on the photo).
 * Installed iPhone web apps lay out differently from Safari, and these numbers are the only way to see how.
 */
export function screenInfo(insets: EdgeInsets): string {
  const viewport = window.visualViewport;
  const root = document.getElementById('root')?.getBoundingClientRect();
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
  const ios = navigator.userAgent.match(/OS (\d+)_(\d+)/);
  const meta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')?.getAttribute('content');
  const round = (n: number | undefined) => (n === undefined ? '–' : Math.round(n));

  return [
    `Instalada: ${standalone ? 'sim' : 'não'}${ios ? ` · iOS ${ios[1]}.${ios[2]}` : ''}`,
    `Ecrã: ${screen.width} × ${screen.height}`,
    `Janela: ${window.innerWidth} × ${window.innerHeight}`,
    `Área visível: ${round(viewport?.width)} × ${round(viewport?.height)}, desvio ${round(viewport?.offsetTop)}`,
    `App: do ${round(root?.top)} ao ${round(root?.bottom)}`,
    `Margens do sistema: cima ${envInset('top')}, baixo ${envInset('bottom')}`,
    `Margens usadas: cima ${round(insets.top)}, baixo ${round(insets.bottom)}`,
    `Barra de estado: ${meta ?? '–'}`,
  ].join('\n');
}
