import { useEffect, useRef, type CSSProperties } from 'react';
import { AppViewport, Phone } from '../components/Phone';
import { subscribeScroll } from '../hooks/scrollBus';
import { clamp01, Highlight, LIFT_Z, mix, smooth, StageCopy, stageLift, stageVisibility } from './storyParts';
import { storyStages } from './storyStages';
import story from './ScrollStory.module.css';
import styles from './MobileStory.module.css';

/* Scroll length of each stage, in screen heights. */
const STAGE = 0.9;
const COUNT = storyStages.length;
/* Rig geometry, as on desktop: 461 × 780 (phone at y 20, 740 tall). The whole
   phone always fits under the copy, tilt included. */
const RIG_W = 461;
const RIG_H = 820;
/** The phone is drawn at half size, so the pop-out travels further to read as clearly. */
const LIFT = LIFT_Z * 1.35;

/**
 * Phones: the desktop story in portrait. The copy sits on top, ONE phone below;
 * while the section is pinned, scrolling swaps copy and screen and each
 * highlight pops out of the screen, the phone turning a little per stage.
 */
export function MobileStory() {
  const section = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rig = useRef<HTMLDivElement>(null);
  const dim = useRef<HTMLDivElement>(null);
  const copies = useRef<Array<HTMLDivElement | null>>([]);
  const screens = useRef<Array<HTMLDivElement | null>>([]);
  const highlights = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    let scale = 0.5;
    let s = 0;
    let arrive = 0;

    const placeRig = () => {
      if (!rig.current) return;
      const ry = mix(-22, -12, s / COUNT);
      const rise = (1 - arrive) * 120;
      rig.current.style.transform =
        `translate3d(-50%, ${rise.toFixed(1)}px, 0) rotateX(${mix(14, 8, arrive).toFixed(2)}deg) ` +
        `rotateY(${ry.toFixed(2)}deg) rotateZ(6deg) scale(${scale.toFixed(4)})`;
    };

    // The room left under the copy changes when the fonts arrive or the screen turns.
    const resize = new ResizeObserver(() => {
      const box = stage.current;
      if (!box) return;
      scale = Math.min(box.clientHeight / RIG_H, (box.clientWidth * 1.15) / RIG_W);
      placeRig();
    });
    if (stage.current) resize.observe(stage.current);

    const unsubscribe = subscribeScroll(() => {
      const element = section.current;
      const pinned = sticky.current;
      if (!element || !pinned) return;
      const rect = element.getBoundingClientRect();
      const distance = rect.height - pinned.clientHeight;
      s = clamp01(distance > 0 ? -rect.top / distance : 0) * COUNT;
      // The phone rises into place as the section arrives.
      arrive = smooth(1 - rect.top / pinned.clientHeight);

      let dimAmount = 0;
      storyStages.forEach((_, i) => {
        const vis = stageVisibility(i, s, COUNT);
        const lift = stageLift(i, s, COUNT);
        dimAmount += vis * lift;
        const copy = copies.current[i];
        if (copy) {
          copy.style.opacity = vis.toFixed(3);
          copy.style.transform = `translate3d(0, ${((1 - vis) * (s > i ? -20 : 20)).toFixed(1)}px, 0)`;
          copy.style.visibility = vis < 0.01 ? 'hidden' : 'visible';
        }
        const screen = screens.current[i];
        if (screen) screen.style.opacity = vis.toFixed(3);
        const highlight = highlights.current[i];
        if (highlight) {
          highlight.style.opacity = vis.toFixed(3);
          highlight.style.setProperty('--lift', lift.toFixed(3));
          highlight.style.transform = `translateZ(${(lift * LIFT).toFixed(1)}px)`;
        }
      });
      if (dim.current) dim.current.style.opacity = (dimAmount * 0.66).toFixed(3);
      placeRig();
    });

    return () => {
      resize.disconnect();
      unsubscribe();
    };
  }, []);

  return (
    <section
      ref={section}
      className={styles.section}
      style={{ '--stages': COUNT * STAGE } as CSSProperties}
      aria-label="Como funciona"
    >
      {storyStages.map((s, i) => (
        <span
          key={s.id}
          id={s.id}
          className={styles.anchor}
          style={{ top: `calc(${((i + 0.35) * STAGE).toFixed(3)} * 100svh)` }}
        />
      ))}
      <div ref={sticky} className={styles.sticky}>
        <div className={styles.copyStack}>
          {storyStages.map((s, i) => (
            <div
              key={s.id}
              ref={(el) => {
                copies.current[i] = el;
              }}
              className={styles.copy}
            >
              <StageCopy stage={s} />
            </div>
          ))}
        </div>
        <div ref={stage} className={styles.stage}>
          <div ref={rig} className={`${story.rig} ${styles.rig}`}>
            <Phone className={story.phone} label="Telemóvel com a app Trakio" overlay={<div ref={dim} className={story.dim} />}>
              {storyStages.map((s, i) => (
                <div
                  key={s.id}
                  ref={(el) => {
                    screens.current[i] = el;
                  }}
                  className={story.screenLayer}
                  role="img"
                  aria-label={s.phoneLabel}
                >
                  <AppViewport>{s.screen}</AppViewport>
                </div>
              ))}
            </Phone>
            {storyStages.map((s, i) => (
              <Highlight
                key={s.id}
                stage={s}
                innerRef={(el) => {
                  highlights.current[i] = el;
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
