import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUp, ArrowUpRight, Check, Copy, EnvelopeSimple, LinkedinLogo, List, Play, X } from '@phosphor-icons/react';
import '@fontsource-variable/manrope';
import { CURSOR_CHECKPOINT, OPENING_PORTION, PUZZLE_ASSEMBLY_END, ease, range, studioAt } from './studio';
import { EMAIL, enquiryDraft } from './enquiry';
import { approachAt } from './approach-motion';

gsap.registerPlugin(ScrollTrigger);
const A = '/assets/redesign-v1/';
const PORTRAIT_OPENING = '(max-aspect-ratio: 4/5)';
const PUZZLE = '/assets/approach-puzzle/';
const PERSONAL_SHOWCASE_ART = 'personal-motion-showcase.webp';
type Modal = 'menu' | 'contact' | null;
const approach = [
  { title: 'Understand', file: 'approach-understand-collage', square: true, copy: 'It starts with your product and the people it’s for. Together, we identify the core idea, the problem it solves and what the viewer should understand by the end.', alt: 'Blue and pink cut-paper shapes and gray clouds rise above a person resting their chin on one hand.' },
  { title: 'Shape', file: 'approach-shape-pencil-watch', square: true, copy: 'I build the story through script, storyboard and visual direction. We decide what to show, what to say and how each moment leads to the next.', alt: 'A grayscale hand wearing a black Apple Watch holds a white Apple Pencil against torn blue and pink paper.' },
  { title: 'Bring to life', file: 'approach-bring-to-life-command-m', square: true, copy: 'Animation, editing, music and sound bring the story together. I refine the pacing and details so the finished film feels clear, cohesive and true to your product.', alt: 'A grayscale hand presses black MacBook Command and M keys over a hot-pink starburst and torn sky-blue paper.' },
];
const services = [
  { title: 'Explainers', file: 'capability-explainers-dashboard.webp', mediaClass: 'widescreen-media', copy: 'Make the core idea easy to follow. I turn SaaS features and product concepts into a visual story that explains what your product does and why it matters to the viewer.', alt: 'An emerald workspace dashboard with floating task, calendar, and chat panels.' },
  { title: 'Product demos', file: 'capability-product-demos.jpg', mediaClass: 'wide-media', credit: 'FROM THE OFACTO LABS LAUNCH FILM', copy: 'Show the product in use. A focused walkthrough connects interface, action and outcome, helping viewers understand a workflow and how it could fit into their day.', alt: 'Project VEX landlord dashboard shown in the Ofacto Labs launch film.' },
  { title: 'Launch films', file: 'capability-launch-films.jpg', mediaClass: 'wide-media', credit: 'OFACTO LABS / CLIENT FILM', copy: 'Give your product a considered introduction. I bring the idea, key features and visual identity into a film that sets the scene for launch day.', alt: 'The VEX 0.5 product reveal from the Ofacto Labs launch film.' },
  { title: 'Promotional videos', file: PERSONAL_SHOWCASE_ART, mediaClass: 'wide-media', credit: 'PERSONAL MOTION SHOWCASE', copy: 'Put one message in focus. A promotional film brings your product, campaign or announcement into a short visual story shaped for its audience and context.', alt: 'A glasslike purple and blue mascot from the self-initiated motion showcase.' },
];
function TextLink({ children, onClick, primary = false }: { children: React.ReactNode; onClick: () => void; primary?: boolean }) {
  return <button className={`text-link ${primary ? 'btn-primary' : 'btn-ghost'}`} onClick={onClick}><span>{children}</span><ArrowUpRight size={16} /></button>;
}

function VideoFormats({ reduced, onContact }: { reduced: boolean; onContact: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (reduced || !root.current || !stage.current) return;
    const list = root.current;
    const imageStage = stage.current;
    const rows = [...list.querySelectorAll('.service-section')];
    const layers = [...imageStage.querySelectorAll<HTMLElement>('.service-image-layer')];
    const media = gsap.matchMedia();

    media.add('(min-width: 851px) and (min-aspect-ratio: 4/3)', () => {
      const render = () => {
        const frame = imageStage.getBoundingClientRect();
        const rowBounds = rows.map(row => row.getBoundingClientRect());

        rowBounds.forEach((row, i) => {
          const layer = layers[i];
          const visible = row.top < frame.bottom && row.bottom > frame.top;
          layer.style.visibility = visible ? 'visible' : 'hidden';
          if (!visible) return;

          // Follow the row boundaries while the image stays in the sticky stage.
          const top = Math.max(0, row.top - frame.top);
          const bottom = Math.max(0, frame.bottom - row.bottom - 1);
          const progress = range(frame.height - row.top, 0, frame.height + row.height);
          layer.style.clipPath = `inset(${top}px 0 ${bottom}px)`;
          layer.style.setProperty('--service-image-scale', String(1.24 - .24 * progress));
        });
      };

      const trigger = ScrollTrigger.create({
        trigger: list,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: render,
        onRefresh: render,
      });
      render();
      return () => trigger.kill();
    });

    return () => media.revert();
  }, [reduced]);

  return <div className={`services-list container${reduced ? '' : ' services-list--scroll'}`} ref={root}>
    <div className="service-rows">
      {services.map((service, i) => <section className="service-section" key={service.title}>
        <div className="service-copy">
          <div className="service-topline micro"><span>VIDEO FORMAT</span><span>{String(i + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}</span></div>
          <h3>{service.title}</h3>
          <p>{service.copy}</p>
          <TextLink onClick={onContact}>Discuss your project</TextLink>
        </div>
        <figure className={`service-media ${service.mediaClass}`}>
          <img src={`${A}${service.file}`} alt={service.alt} loading="lazy" />
          {service.credit && <figcaption className="micro">{service.credit}</figcaption>}
        </figure>
      </section>)}
    </div>
    {!reduced && <div className="services-stage" ref={stage} aria-hidden="true">
      {services.map(service => <div className="service-image-layer" key={service.file}>
        <img src={`${A}${service.file}`} alt="" loading="lazy" />
      </div>)}
    </div>}
  </div>;
}

const SELECTED_WORKS_ASSET = '/assets/selected-works/';
const SELECTED_WORKS_ENTRY_FRAME = 19;
const SELECTED_WORKS_LAST_FRAME = 147;
const SELECTED_WORKS_FPS = 30;

function SelectedWorks({ reduced }: { reduced: boolean }) {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const animated = !reduced && !failed;

  useLayoutEffect(() => {
    const section = root.current;
    const film = video.current;
    if (!animated || !section || !film) return;

    let desiredFrame = 0;
    const showFrame = () => {
      if (film.readyState < 1 || film.seeking) return;
      const time = (desiredFrame + 0.1) / SELECTED_WORKS_FPS;
      if (Math.abs(time - film.currentTime) > 0.01) film.currentTime = time;
    };
    const sync = (trigger: ScrollTrigger) => {
      const scroll = trigger.scroll();
      const pinnedStart = trigger.start + innerHeight;
      const entry = range(scroll, trigger.start, pinnedStart);
      const pinned = range(scroll, pinnedStart, trigger.end);
      desiredFrame = Math.round(entry * SELECTED_WORKS_ENTRY_FRAME + pinned * (SELECTED_WORKS_LAST_FRAME - SELECTED_WORKS_ENTRY_FRAME));
      section.style.setProperty('--works-feather', String(1 - ease(entry)));
      section.style.setProperty('--works-entry', String(entry * entry));
      showFrame();
    };
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom bottom',
      onUpdate: sync,
      onRefresh: sync,
    });
    sync(trigger);
    film.addEventListener('loadedmetadata', showFrame);
    film.addEventListener('seeked', showFrame);

    const load = () => {
      if (!film.getAttribute('src')) film.src = SELECTED_WORKS_ASSET + 'sailboat-v2.mp4';
    };
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        load();
        observer?.disconnect();
      },
      { rootMargin: '125% 0px' },
    );
    if (observer) observer.observe(section);
    else load();

    return () => {
      observer?.disconnect();
      trigger.kill();
      section.style.removeProperty('--works-feather');
      section.style.removeProperty('--works-entry');
      film.removeEventListener('loadedmetadata', showFrame);
      film.removeEventListener('seeked', showFrame);
    };
  }, [animated]);

  return <section id="selected-works" className={`selected-works${animated ? ' selected-works--scroll' : ''}`} ref={root} aria-labelledby="selected-works-title">
    <div className="selected-works-stage">
      {animated
        ? <video ref={video} className="selected-works-media" poster={SELECTED_WORKS_ASSET + 'sailboat-entry-v2.webp'}
            preload="auto" playsInline muted aria-hidden="true" onError={() => setFailed(true)} />
        : <img className="selected-works-media" src={SELECTED_WORKS_ASSET + 'sailboat-still.webp'} alt=""
            loading="lazy" decoding="async" />}
      <h2 id="selected-works-title" className="selected-works-title">Selected Works</h2>
    </div>
  </section>;
}

function Opening({ reduced, onContact }: { reduced: boolean; onContact: () => void }) {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const puzzleVideo = useRef<HTMLVideoElement>(null);
  const [portrait, setPortrait] = useState(() => matchMedia(PORTRAIT_OPENING).matches);
  const [failedSource, setFailedSource] = useState('');
  const [failedPuzzleSource, setFailedPuzzleSource] = useState('');
  const [replay, setReplay] = useState(0);
  const asset = `/assets/cursor-glass/cursor-rocket${portrait ? '-portrait' : ''}`;
  const openingSource = asset + '-v7.mp4';
  const failed = failedSource === openingSource;
  const puzzleSource = PUZZLE + (portrait ? 'assembly-portrait.mp4' : 'assembly-v2.mp4');
  const puzzleStill = PUZZLE + (portrait ? 'assembled-portrait.webp' : 'assembled.webp');
  const puzzlePoster = PUZZLE + (portrait ? 'opening-portrait.webp' : 'opening.webp');
  useEffect(() => {
    const query = matchMedia(PORTRAIT_OPENING);
    const update = () => setPortrait(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  useLayoutEffect(() => {
    if (reduced) return;
    const section = root.current!, film = video.current, puzzle = puzzleVideo.current;
    const node = (selector: string) => section.querySelector<HTMLElement>(selector)!;
    const intro = node('.hero-intro'), promise = node('.promise'), shade = node('.film-shade'), portal = node('.approach-portal'), portalCopy = node('.portal-copy'), cue = node('.hero-bottom'), glow = node('.ambient-glow');
    const smokeTint = node('.smoke-tint');
    let disposed = false, progress = 0, desired = 0, puzzleDesired = 0;
    let arriving = Boolean(film);
    const handoff = { value: 1 };
    let catchUp: gsap.core.Tween | undefined;
    const seek = (media: HTMLVideoElement | null, time: number) => {
      if (disposed || !media || media.readyState < 1 || media.seeking) return;
      if (Math.abs(media.currentTime - time) > .01) media.currentTime = time;
    };
    const seekOpening = () => {
      if (!arriving) seek(film, desired);
    };
    const seekPuzzle = () => seek(puzzle, puzzleDesired);
    const render = (p: number) => {
      if (disposed) return;
      progress = p; section.dataset.progress = p.toFixed(4);
      const pose = studioAt(p, film?.duration, puzzle?.duration);
      const opening = pose.openingProgress;
      desired = arriving ? 0 : CURSOR_CHECKPOINT + (pose.videoTime - CURSOR_CHECKPOINT) * handoff.value;
      puzzleDesired = pose.puzzleTime;
      seekOpening();
      seekPuzzle();
      glow.style.opacity = String(pose.glowOpacity);
      section.dataset.videoTarget = desired.toFixed(4);
      section.dataset.puzzleTarget = puzzleDesired.toFixed(4);
      intro.style.opacity = String(pose.introOpacity);
      intro.style.transform = `translateY(${-range(opening, 0, .28) * 35}px)`;
      intro.style.visibility = opening > .3 ? 'hidden' : 'visible';
      intro.inert = pose.introOpacity < .95;
      promise.style.opacity = String(pose.promiseOpacity);
      promise.style.visibility = pose.promiseOpacity > 0 ? 'visible' : 'hidden';
      shade.style.opacity = String(pose.shade);
      smokeTint.style.opacity = String(pose.smokeTint);
      portal.style.visibility = pose.portalOpacity > 0 ? 'visible' : 'hidden';
      portal.style.opacity = String(pose.portalOpacity);
      portalCopy.style.opacity = String(pose.portalCopy);
      portalCopy.style.pointerEvents = pose.portalInteractive ? 'auto' : 'none';
      portalCopy.inert = !pose.portalInteractive;
      cue.style.opacity = String(1 - range(opening, .15, .24)); cue.style.visibility = opening > .25 ? 'hidden' : 'visible';
    };
    const finishArrival = (skipped = false) => {
      if (disposed || !arriving || !film) return;
      arriving = false;
      section.dataset.openingPhase = 'scroll';
      gsap.ticker.remove(watchArrival);
      film.pause();
      // Keep the page scroll responsive during arrival, then ease the video
      // from its resting pose to any scroll progress accrued in the meantime.
      handoff.value = !skipped && progress > 0 ? 0 : 1;
      render(progress);
      if (handoff.value === 0) {
        catchUp = gsap.to(handoff, { value: 1, duration: .45, ease: 'power2.out', onUpdate: () => render(progress) });
      }
    };
    function watchArrival() {
      if (film && (film.currentTime >= CURSOR_CHECKPOINT || film.ended)) finishArrival();
    }
    const mediaError = () => finishArrival(true);
    const updateDurations = () => render(progress);
    film?.pause();
    puzzle?.pause();
    film?.addEventListener('loadedmetadata', updateDurations);
    film?.addEventListener('seeked', seekOpening);
    film?.addEventListener('error', mediaError);
    film?.addEventListener('timeupdate', watchArrival);
    puzzle?.addEventListener('loadedmetadata', updateDurations);
    puzzle?.addEventListener('seeked', seekPuzzle);
    const playhead = { p: 0 };
    const tween = gsap.to(playhead, { p: 1, ease: 'none', onUpdate: () => render(playhead.p), scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: .25, invalidateOnRefresh: true } });
    render(tween.scrollTrigger?.progress ?? 0);
    section.dataset.openingPhase = arriving ? 'arrival' : 'scroll';
    if (film && progress > 0) finishArrival(true);
    else if (film) {
      film.currentTime = 0;
      gsap.ticker.add(watchArrival);
      void film.play().catch(() => finishArrival(true));
    }
    return () => {
      disposed = true;
      gsap.ticker.remove(watchArrival);
      catchUp?.kill();
      film?.pause();
      film?.removeEventListener('loadedmetadata', updateDurations);
      film?.removeEventListener('seeked', seekOpening);
      film?.removeEventListener('error', mediaError);
      film?.removeEventListener('timeupdate', watchArrival);
      puzzle?.removeEventListener('loadedmetadata', updateDurations);
      puzzle?.removeEventListener('seeked', seekPuzzle);
      tween.scrollTrigger?.kill(); tween.kill();
      intro.inert = false; portalCopy.inert = false;
      for (const el of [intro, promise, shade, portal, portalCopy, cue, glow, smokeTint]) { el.style.opacity = ''; el.style.visibility = ''; el.style.transform = ''; el.style.pointerEvents = ''; }
    };
  }, [reduced, replay, openingSource]);
  return <section className={`hero-runway ${reduced ? 'static-story' : ''}`} ref={root} aria-label="Introduction and creative approach">
    <div className="hero-stage">
      {reduced || failed ? <img className="hero-film" src={asset + '-checkpoint.webp'} alt="A glossy cyan-to-magenta cursor on blue fluted glass." /> : <video key={openingSource} ref={video} className="hero-film" src={openingSource} poster={asset + '-start.webp'} muted playsInline preload="auto" aria-label="A 3D cursor rises and trails smoke as you scroll" onError={() => setFailedSource(openingSource)} />}
      {!reduced && <div className="smoke-tint" aria-hidden="true" />}
      {!reduced && <div className="ambient-glow" aria-hidden="true"><span className="ambient-glow-pink" /><span className="ambient-glow-cyan" /></div>}
      <div className="film-shade" aria-hidden="true" />
      <div className="hero-intro"><h1>Your story.<br />In motion.</h1><div className="hero-description"><p>SaaS explainers, product demos and launch films.</p><button className="btn-primary hero-contact" onClick={onContact}>Start a project <ArrowUpRight size={17} /></button></div></div>
      <div className="hero-bottom"><a className="micro scroll-cue" href="#approach" onClick={e => { e.preventDefault(); const el = root.current!; window.scrollTo({ top: reduced ? el.offsetTop + el.offsetHeight : el.offsetTop + (el.offsetHeight - innerHeight) * .45 * OPENING_PORTION, behavior: reduced ? 'auto' : 'smooth' }); }}><ArrowDown size={15} /> Scroll to explore</a>{!reduced && <button className="micro replay-intro" onClick={() => { window.scrollTo({ top: 0, behavior: 'auto' }); setReplay(n => n + 1); }}><Play size={11} /> Restart scene</button>}<span className="micro hero-index">01 — Introduction</span></div>
      <div className="promise"><span className="micro">THE IDEA BEHIND THE WORK</span><h2>I find the story<br />in your product.<br /><span>Then bring it to life.</span></h2></div>
      <div className="approach-portal">
        {reduced || failedPuzzleSource === puzzleSource
          ? <img className="portal-film" src={puzzleStill} alt="" loading="lazy" />
          : <video key={puzzleSource} className="portal-film" ref={puzzleVideo} src={puzzleSource} poster={puzzlePoster} muted playsInline preload="auto" aria-hidden="true" onError={() => setFailedPuzzleSource(puzzleSource)} />}
        <div className="portal-shade" aria-hidden="true" />
        <div className="portal-copy">
          <div><p className="micro">01 / THE APPROACH</p><h2>How I shape<br />your story.</h2></div>
          <div className="portal-summary"><p>I begin with what your product does, who it helps and what they need to understand. That gives every scene a reason to be there.</p><TextLink primary onClick={onContact}>Tell me about your project</TextLink></div>
          <div className="practice-ribbon micro">SaaS explainers <span>Product demos</span><span>Launch films</span><span>Promotional videos</span></div>
        </div>
      </div>
    </div>
  </section>;
}

function Approach({ reduced, onContact }: { reduced: boolean; onContact: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (reduced) return;
    const section = root.current!;
    const backgrounds = [...section.querySelectorAll<HTMLElement>('.chapter-backdrop')];
    const images = [...section.querySelectorAll<HTMLElement>('.chapter-image-layer')];
    const copies = [...section.querySelectorAll<HTMLElement>('.chapter-motion-copy')];
    const render = (p: number) => {
      section.dataset.progress = p.toFixed(4);
      approachAt(p).forEach((pose, i) => {
        backgrounds[i].style.opacity = String(pose.backgroundOpacity);
        backgrounds[i].style.transform = `translateY(${pose.backgroundY}svh)`;
        const image = images[i];
        image.style.clipPath = `inset(${(1 - pose.imageReveal) * 50}%)`;
        image.style.opacity = String(pose.imageOpacity);
        image.style.visibility = pose.imageReveal > 0 && pose.imageOpacity > 0 ? 'visible' : 'hidden';
        copies[i].style.transform = `translateY(${pose.copyY}svh)`;
        copies[i].style.opacity = String(pose.copyOpacity);
        copies[i].style.visibility = pose.copyOpacity > .001 ? 'visible' : 'hidden';
        copies[i].inert = !pose.active;
        copies[i].setAttribute('aria-hidden', String(!pose.active));
      });
    };
    const playhead = { p: 0 };
    const entry = gsap.fromTo(section, { '--approach-entry-offset': 1 }, {
      '--approach-entry-offset': 0,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'top top', scrub: true },
    });
    const tween = gsap.to(playhead, { p: 1, ease: 'none', onUpdate: () => render(playhead.p), scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: .65, invalidateOnRefresh: true } });
    render(0);
    return () => { entry.scrollTrigger?.kill(); entry.kill(); tween.scrollTrigger?.kill(); tween.kill(); };
  }, [reduced]);
  if (reduced) return <div id="approach" className="approach-chapters">{approach.map((item, i) => <section className="approach-chapter" key={item.title} aria-labelledby={`approach-${i}`}><img className="approach-background" src={`${A}${item.file}.webp`} alt="" loading="lazy" /><div className={item.square ? 'chapter-inner chapter-inner--square' : 'chapter-inner'}><figure className="approach-foreground"><img src={`${A}${item.file}.webp`} alt={item.alt} loading="lazy" /></figure><div className="chapter-copy"><p className="micro chapter-number">0{i + 1} / 03</p><h3 id={`approach-${i}`}>{item.title}</h3><p>{item.copy}</p><TextLink primary onClick={onContact}>Talk through your idea</TextLink></div></div></section>)}</div>;
  return <div id="approach" className="approach-motion" ref={root} aria-label="How I approach your project">
    <div className="approach-stage">
      <div className="chapter-backdrops" aria-hidden="true">{approach.map(item => <img className="chapter-backdrop" key={item.file} src={`${A}${item.file}.webp`} alt="" />)}</div>
      <div className="chapter-inner motion-chapter-inner">
        <div className="chapter-image-stack">{approach.map(item => <figure className={item.square ? 'chapter-image-layer chapter-image-layer--square' : 'chapter-image-layer'} key={item.file}><img src={`${A}${item.file}.webp`} alt={item.alt} /></figure>)}</div>
        <div className="chapter-copy-stack">{approach.map((item, i) => <section className="chapter-copy chapter-motion-copy" key={item.title} aria-labelledby={`approach-${i}`}><p className="micro chapter-number">0{i + 1} / 03</p><h3 id={`approach-${i}`}>{item.title}</h3><p>{item.copy}</p><TextLink primary onClick={onContact}>Talk through your idea</TextLink></section>)}</div>
      </div>
    </div>
  </div>;
}

function WorkFilm({ src, poster, label, width, height }: {
  src: string; poster: string; label: string; width: number; height: number;
}) {
  return <video className="work-film" src={src} poster={poster} width={width} height={height}
    aria-label={label} controls muted playsInline preload="none">
    <a href={src}>Open the video</a>
  </video>;
}

function SelectedFilms({ reduced }: { reduced: boolean }) {
  const root = useRef<HTMLElement>(null);
  const resumeOnEntry = useRef<Set<HTMLVideoElement> | null>(null);

  useEffect(() => {
    const section = root.current!;
    const films = [...section.querySelectorAll<HTMLVideoElement>('.work-film')];
    const waiting = resumeOnEntry.current ??= new Set(films);
    if (reduced) films.forEach(film => film.pause());

    const pauseForScroll = (film: HTMLVideoElement) => {
      if (!film.paused) {
        film.pause();
        waiting.add(film);
      }
    };
    const playOne = (event: Event) => {
      if (!(event.target instanceof HTMLVideoElement) || event.target.paused) return;
      waiting.delete(event.target);
      films.filter(film => film !== event.target).forEach(pauseForScroll);
    };
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
      for (const entry of entries) {
        const film = entry.target as HTMLVideoElement;
        if (!entry.isIntersecting) pauseForScroll(film);
        if (reduced || entry.intersectionRatio < .4 || !waiting.has(film) || !film.paused || film.ended) continue;
        waiting.delete(film);
        // If autoplay is blocked, playback is still available through the native controls.
        void film.play().catch(() => {});
      }
    }, { threshold: [0, .4] });
    section.addEventListener('play', playOne, true);
    films.forEach(film => observer?.observe(film));
    return () => {
      observer?.disconnect();
      section.removeEventListener('play', playOne, true);
    };
  }, [reduced]);

  return <section className="work-section container" id="work" ref={root}>
    <div className="section-heading">
      <p className="micro">03 / SELECTED WORK</p>
      <span className="micro">A CLIENT FILM. A PERSONAL EXPLORATION.</span>
    </div>
    <article className="work-feature ofacto">
      <WorkFilm src="/assets/ofacto-launch.mp4" poster={`${A}work-ofacto.jpg`}
        label="Ofacto Labs pilot programme launch film" width={1600} height={900} />
      <div className="work-caption">
        <p className="micro">CLIENT WORK / PILOT PROGRAMME LAUNCH</p>
        <h2>Ofacto Labs</h2>
        <p>A client launch film, from script and storyboard through<br className="desktop-break" /> animation, editing, music and sound.</p>
      </div>
    </article>
    <article className="work-feature personal">
      <WorkFilm src="/assets/personal-motion-showcase.mp4" poster={`${A}${PERSONAL_SHOWCASE_ART}`}
        label="Your story in motion personal showcase" width={2532} height={1400} />
      <div className="work-caption">
        <p className="micro">SELF-INITIATED WORK / PERSONAL MOTION SHOWCASE</p>
        <h2>Your story in motion</h2>
        <p>An exploration of SaaS storytelling,<br className="desktop-break" /> interface animation and visual rhythm.</p>
        <small>Silent preview</small>
      </div>
    </article>
  </section>;
}

export function App() {
  const root = useRef<HTMLDivElement>(null), dialog = useRef<HTMLDialogElement>(null), lastFocus = useRef<HTMLElement | null>(null);
  const [modal, setModal] = useState<Modal>(null);
  const [systemReduced, setSystemReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).get('motion') === 'reduce');
  const [motionOff, setMotionOff] = useState(false), [copied, setCopied] = useState(false), [emailReady, setEmailReady] = useState(false);
  const reduced = systemReduced || motionOff;
  useEffect(() => { const query = matchMedia('(prefers-reduced-motion: reduce)'); const listener = () => setSystemReduced(query.matches || new URLSearchParams(location.search).get('motion') === 'reduce'); query.addEventListener('change', listener); return () => query.removeEventListener('change', listener); }, []);
  useLayoutEffect(() => {
    const context = gsap.context(() => {
      if (!reduced) {
        gsap.utils.toArray<HTMLElement>('.craft-words span').forEach((el, i) => gsap.fromTo(el, { opacity: .22 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: '.craft-section', start: `top ${70 - i * 14}%`, end: `top ${38 - i * 14}%`, scrub: .5 } }));
      }
      gsap.to('.page-progress-fill', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: reduced ? true : .2 } });
    }, root);
    document.fonts.ready.then(() => ScrollTrigger.refresh()); return () => context.revert();
  }, [reduced]);
  useEffect(() => { if (!modal) return; lastFocus.current = document.activeElement as HTMLElement; const previous = document.body.style.overflow; document.body.style.overflow = 'hidden'; dialog.current?.showModal(); return () => { document.body.style.overflow = previous; dialog.current?.close(); lastFocus.current?.focus(); }; }, [modal]);
  const close = () => { setModal(null); setEmailReady(false); setCopied(false); };
  const contact = () => { setEmailReady(false); setModal('contact'); };
  const navigate = (id: string) => {
    close();
    requestAnimationFrame(() => {
      if (id === 'top') {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      } else if (id === 'approach' && !reduced) {
        const hero = document.querySelector<HTMLElement>('.hero-runway')!;
        const sceneLock = hero.offsetTop + (hero.offsetHeight - innerHeight) * PUZZLE_ASSEMBLY_END;
        // Land beyond the threshold even when the browser rounds scroll positions.
        window.scrollTo({ top: Math.ceil(sceneLock) + 1, behavior: 'smooth' });
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      }
    });
  };
  return <div ref={root} className={`motion-site ${reduced ? 'reduced-motion' : ''}`}>
    <a className="skip-link" href="#work">Skip to selected work</a>
    <header className="site-header"><div className="header-socials"><a href={`mailto:${EMAIL}`} aria-label="Email Vishnu"><EnvelopeSimple size={19} weight="light" /></a><a href="https://www.linkedin.com/in/b-vishnu-priyan/" target="_blank" rel="noreferrer" aria-label="Vishnu Priyan on LinkedIn"><LinkedinLogo size={18} /></a></div><a href="#top" className="wordmark" onClick={e => { e.preventDefault(); navigate('top'); }} aria-label="Vishnu Priyan, back to top">vishnu priyan<span>INDEPENDENT MOTION DESIGNER</span></a><div className="header-actions"><button className="btn-primary nav-contact" onClick={contact}>Start a project <ArrowUpRight size={16} /></button><button className="menu-trigger micro" onClick={() => setModal('menu')} aria-haspopup="dialog" aria-label="Menu"><span className="menu-label">Menu</span><List size={25} weight="light" /></button></div></header>
    <main id="top"><Opening reduced={reduced} onContact={contact} />
      <Approach reduced={reduced} onContact={contact} />
      <section className="craft-section container" id="services"><div className="craft-copy"><p className="micro">02 / WHAT I CAN HELP WITH</p><h2 className="craft-words"><span>A clear story.</span><span>A considered frame.</span><span>A reason for every move.</span></h2><p className="body-copy">I create motion that helps people follow your product’s story. From the first script to the final sound mix, I shape the details around what your audience needs to understand.</p><TextLink primary onClick={contact}>Tell me about your project</TextLink></div><img className="craft-image" src={`${A}craft-detail.webp`} alt="A precise glass corner with a red alignment point, illustrating attention to detail." loading="lazy" /></section>
      <VideoFormats reduced={reduced} onContact={contact} />
      <SelectedWorks reduced={reduced} />
      <SelectedFilms reduced={reduced} />
      <section className="closing" id="contact"><img src={`${A}studio-settled.webp`} alt="The three glass displays return in the dark motion studio." loading="lazy" /><div className="closing-copy"><p className="micro">HAVE A PRODUCT IN MIND?</p><h2>Let’s make it<br />understood.</h2><button className="outline-button btn-primary" onClick={contact}>Tell me about your project <ArrowUpRight size={17} /></button></div></section>
    </main>
    <footer className="site-footer container"><div className="footer-top"><a className="footer-name" href="#top" onClick={e => { e.preventDefault(); navigate('top'); }}>vishnu priyan</a><p>Independent motion designer.<br />From script to final frame.</p><button className="back-top micro" onClick={() => navigate('top')}>Back to top <ArrowUp size={16} /></button></div><div className="footer-bottom"><a href={`mailto:${EMAIL}`}>{EMAIL} <ArrowUpRight size={13} /></a><div className="footer-links"><a href="https://www.linkedin.com/in/b-vishnu-priyan/" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={12} /></a><a href="https://www.fiverr.com/vishnu_priyan_b/" target="_blank" rel="noreferrer">Fiverr <ArrowUpRight size={12} /></a></div><span>© {new Date().getFullYear()} Vishnu Priyan</span></div></footer>
    <div className="page-progress" aria-hidden="true"><div className="page-progress-fill" /></div>
    <dialog ref={dialog} className={`site-dialog ${modal === 'menu' ? 'menu-dialog' : ''}`} aria-label={modal === 'menu' ? 'Explore the site' : 'Project enquiry'} onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target === e.currentTarget && modal !== 'menu') close(); }}><button className="dialog-close" onClick={close} aria-label="Close dialog"><X size={23} weight="light" /></button>
      {modal === 'menu' ? <div className="menu-content"><p className="micro">VISHNU PRIYAN / INDEPENDENT MOTION</p><nav aria-label="Main navigation">{[['01', 'Introduction', 'top'], ['02', 'Approach', 'approach'], ['03', 'Services', 'services'], ['04', 'Selected work', 'selected-works']].map(([n, label, id]) => <a href={`#${id}`} onClick={e => { e.preventDefault(); navigate(id); }} key={id}><span className="micro">{n}</span>{label}<ArrowUpRight size={30} weight="light" /></a>)}<button onClick={contact}><span className="micro">05</span>Let’s talk<ArrowUpRight size={30} weight="light" /></button></nav><div className="menu-bottom"><a href={`mailto:${EMAIL}`}>{EMAIL}</a><button className="micro motion-control" onClick={() => { window.scrollTo({ top: 0, behavior: 'auto' }); setMotionOff(v => !v); }} disabled={systemReduced}>{systemReduced ? 'Reduced motion enabled' : reduced ? 'Motion off — enable' : 'Motion on — disable'}</button></div></div> : modal === 'contact' ? <div className="enquiry-content"><p className="micro">A GOOD PROJECT STARTS WITH A CONVERSATION</p><h2>Tell me about<br />your project.</h2><p className="enquiry-intro">Share what you’re building, who it’s for and what you’d like the video to explain.</p><form onSubmit={e => { e.preventDefault(); window.location.href = enquiryDraft(new FormData(e.currentTarget)); setEmailReady(true); }}><div className="form-row"><label>Your name<input name="name" autoComplete="name" placeholder="Name" required /></label><label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@company.com" required /></label></div><label>Product or website <span>(optional)</span><input name="product" placeholder="Your product name or link" /></label><div className="form-row"><label>What do you need?<select name="type" aria-label="What do you need?"><option>Explainer</option><option>Product demo</option><option>Launch film</option><option>Promotional video</option><option>Let’s discuss</option></select></label><label>Deadline / budget <span>(optional)</span><input name="timing" placeholder="A rough idea is fine" /></label></div><label>Project brief<textarea name="brief" rows={3} placeholder="What should your audience understand by the end?" required /></label><button type="submit" className="outline-button btn-primary">Continue in email <ArrowUpRight size={16} /></button><p className="form-note" role="status">{emailReady ? 'Your email app was requested. Send the draft there, or copy my address below.' : 'Opens your email app with these details. Nothing is submitted here.'}</p></form><button className="copy-email" onClick={async () => { try { await navigator.clipboard.writeText(EMAIL); setCopied(true); } catch { setCopied(false); } }}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'Email address copied' : 'Copy my email address'}</button><a className="direct-email" href={`mailto:${EMAIL}`}>{EMAIL}</a></div> : null}
    </dialog>
  </div>;
}
