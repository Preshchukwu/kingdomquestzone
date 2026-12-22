# Animation Brief — Social Gaming Marketing Site

Goal: every visitor should feel the site is *alive* from the first frame. It should feel cinematic, playful and social, but stay smooth (60fps) and never block the content.

---

## 1. Stack (use these)

- **GSAP + ScrollTrigger + SplitText + Flip + MorphSVG + DrawSVG**: core timeline and scroll engine. All GSAP plugins are free now.
- **Lenis**: buttery smooth scrolling, synced to the GSAP ticker.
- **Three.js via React Three Fiber + Drei** (or plain Three.js): the 3D world, camera fly-throughs and particles.
- **@react-three/postprocessing**: bloom, chromatic aberration, depth of field, noise.
- **Rive** (or Lottie): interactive character and mascot animations with state machines.
- **Motion (Framer Motion)**: UI micro-interactions if the project uses React.
- Optional: **Spline** to build 3D scenes visually and export them.

Use one master GSAP timeline per section, scrubbed by ScrollTrigger. Lenis drives scroll, and GSAP drives everything else.

---

## 2. Opening sequence (first 3–5 seconds)

1. **Preloader that's a mini-game**: a progress bar shaped like a game card flipping, dice rolling, or a loading ring made of player avatars joining one by one ("12 players joined…"). Show percentage counters with digit-roll animation.
2. **Portal reveal**: the preloader shape scales up and becomes a mask (clip-path or SVG mask) that opens into the hero world.
3. **Camera drop-in**: the 3D camera starts high in space and dives through clouds or particles into the hero scene with an ease like `expo.out`.
4. **Headline split reveal**: SplitText by characters. Letters fly in from random 3D rotations (rotateX/Y, z-depth), staggered, then settle with a slight overshoot (`back.out(1.7)`).
5. **Floating hero objects**: game cards, chips, controllers, emojis and chat bubbles orbit the headline with gentle sine-wave float. They react to the cursor with parallax and tilt toward the mouse.
6. **Sound (optional, muted by default)**: a soft whoosh and chime on reveal, with a toggle in the corner.

---

## 3. Scroll storytelling

- **Scroll-driven camera flight**: one continuous 3D world. Scrolling moves the camera along a CatmullRom spline path through "islands", one per feature (Play, Chat, Compete, Win). The camera eases in, pauses (pin) on each island while its text animates, then flies on.
- **Zoom-through transitions**: zoom *into* an object (a phone screen, a card, a player's eye, a portal) until it fills the screen, and the next section lives inside it. Then zoom *out* to reveal the previous scene was a tiny part of a bigger world (infinite-zoom effect).
- **Pinned horizontal scroll**: a section of game modes or characters that scrolls sideways while the page is pinned, with cards tilting in 3D as they pass the center.
- **Card stack shuffle**: feature cards stacked like a deck. On scroll, each card flips, fans out, and deals itself into a grid (use Flip plugin).
- **Text that types and glitches**: stats like "2M+ players" count up. Labels scramble-decode (ScrambleText) into place.
- **Mask and wipe reveals**: images reveal through animated shapes (circles expanding, diagonal wipes, pixel/dither dissolve shader).
- **Velocity reactions**: elements skew, stretch or blur slightly based on scroll speed, then settle when scrolling stops.
- **Color world shifts**: background gradients and lighting change per section, interpolated smoothly on scroll.

---

## 4. Flying things and particles

- **Social flyers**: chat bubbles, hearts, emoji reactions, avatars and "+1 XP" tags fly across the screen on curved paths (MotionPath plugin), like a live stream.
- **Particle swarm morph**: thousands of particles (GPU, instanced or Points) that morph between shapes on scroll: a logo → a controller → a trophy → a crowd of avatars.
- **Paper planes or rockets** that follow the scroll path and lead the eye to the next section.
- **Confetti and fireworks** burst on CTA hover, on "Join" click, and when a leaderboard section enters.
- **Floating island physics**: objects bob, rotate and collide softly (use Rapier or cannon-es if needed).

---

## 5. Interactive and cursor magic

- **Custom cursor**: a glowing orb that grows over links, shows "Play" over videos, and leaves a short trail.
- **Magnetic buttons**: CTAs pull toward the cursor and spring back.
- **3D tilt cards** with glare/shine that follows the mouse (holographic trading-card effect).
- **Hover distortion**: images ripple or liquid-warp on hover (WebGL shader).
- **Live lobby section**: a fake-live lobby with avatars popping in, typing indicators, and messages sliding up in real time.
- **Easter eggs**: Konami code, clicking the logo 5 times, or shaking the mouse triggers a hidden animation.

---

## 6. Section-specific ideas

- **Leaderboard**: rows race into position with rank numbers rolling. Trophy drops in with bounce and a bloom flash.
- **Game modes**: each mode card opens like a portal into a short looping preview.
- **Testimonials**: player cards float in a 3D carousel orbit.
- **Download/CTA**: phone mockup flies in, rotates to face the user, screen lights up, then QR/app buttons pop with confetti.
- **Footer**: the camera pulls all the way out to show the entire world as a small planet, with "See you in the game" text.

---

## 7. Polish and post-processing

- Bloom on glowing objects, subtle chromatic aberration during fast transitions, film grain overlay, depth of field on pinned moments.
- Use consistent easing: `expo.out` for entrances, `power3.inOut` for camera moves, `back.out` for playful pops, `elastic` only for tiny accents.
- Timing: most UI motions 0.4–0.8s. Cinematic camera moves 1.2–2s. Stagger 0.03–0.08s.

---

## 8. Rules (must follow)

- 60fps target. Animate only `transform` and `opacity` in the DOM. Use `will-change` sparingly.
- Lazy-load 3D scenes and heavy assets. Use compressed GLB (Draco/Meshopt) and KTX2 textures.
- Respect `prefers-reduced-motion`: replace flights and zooms with simple fades.
- Mobile: lower particle counts, simpler shaders, disable cursor effects, keep scroll native-feeling. Test on a mid-range Android.
- Never hijack scroll so badly users can't skim. Keep pins short and content readable.
- Content and CTAs must be visible and clickable even if WebGL fails (fallback images).
- Build section by section. Get one section perfect before moving on.

---

## 9. Inspiration to study

Awwwards "Site of the Day" winners, Lusion, Active Theory, Igloo Inc, Bruno Simon's portfolio, Apple product pages (scroll-scrubbed video), Spotify Wrapped, Riot Games and Fortnite event sites.
