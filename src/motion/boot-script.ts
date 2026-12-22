/**
 * Inline <head> script, runs before first paint.
 * Adds `js-motion` to <html> (enabling hide-then-reveal CSS) unless the user prefers reduced motion.
 * Failsafe: if the app hasn't hydrated within 6s (slow phone, blocked JS), remove the class so
 * content is never stuck hidden. MotionRoot sets `window.__kqMotion = true` when it mounts.
 */
export const MOTION_BOOT_SCRIPT = `(function(){try{var d=document.documentElement;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.classList.add("js-motion");setTimeout(function(){if(!window.__kqMotion)d.classList.remove("js-motion")},6000)}catch(e){}})();`;
