// Browsers expose different subsets of these hints. Also watch actual frame
// delivery during the ride so a busy device can switch to lighter effects.
export function prefersLightEffects() {
  const device = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return !!device.connection?.saveData || (device.deviceMemory ?? Infinity) <= 4 || device.hardwareConcurrency <= 4;
}

export function createFrameBudget() {
  let light = prefersLightEffects();
  const touch = matchMedia("(pointer: coarse)").matches;
  let last = 0, next = 0, slow = 0;
  return {
    get light() { return light; },
    get pixels() { return light ? 540_000 : touch ? 840_000 : 1_650_000; },
    get density() { return light ? 1.25 : touch ? 1.5 : 2; },
    // Only skip paints. GSAP still advances the journey by elapsed seconds.
    shouldPaint(seconds: number) {
      const delta = seconds - last;
      last = seconds;
      if (delta < 0) next = 0;
      if (!light) {
        slow = delta > 0.022 && delta < 0.2 ? slow + 1 : Math.max(0, slow - 1);
        if (slow >= 8) light = true;
      }
      if (seconds + 0.002 < next) return false;
      const interval = 1 / (light || touch ? 30 : 60);
      next = Math.max(next + interval, seconds + interval * 0.5);
      return true;
    },
  };
}
