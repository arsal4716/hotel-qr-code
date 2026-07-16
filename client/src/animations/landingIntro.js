import gsap from 'gsap';

export function playLandingIntro(scope) {
  return gsap.context(() => {
    gsap.fromTo(
      '.welcome-stagger',
      { opacity: 0, y: 30, filter: 'blur(6px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 1,
        stagger: 0.18,
        ease: 'power3.out',
      }
    );
  }, scope);
}
