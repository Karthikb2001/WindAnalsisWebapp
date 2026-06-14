export const EXPOSURE_PARAMS: Record<string, { alpha: number; zg: number; z_min: number }> = {
  B: { alpha: 7.0, zg: 1200.0, z_min: 15.0 },
  C: { alpha: 9.5, zg: 900.0, z_min: 15.0 },
  D: { alpha: 11.5, zg: 700.0, z_min: 15.0 },
};

export function calcKz(z_ft: number, exposure: string) {
  const p = EXPOSURE_PARAMS[exposure] || EXPOSURE_PARAMS['C'];
  const z_eff = Math.max(z_ft, p.z_min);
  return Number((2.01 * Math.pow(z_eff / p.zg, 2.0 / p.alpha)).toFixed(4));
}

export function calcQz(kz: number, kzt: number, ke: number, kd: number, V: number) {
  return Number((0.00256 * kz * kzt * ke * kd * V * V).toFixed(3));
}

export function getLeewardCp(L: number, B: number) {
  if (B === 0) return -0.5;
  const ratio = L / B;
  if (ratio <= 1.0) return -0.5;
  if (ratio <= 2.0) return Number((-0.5 + (ratio - 1.0) * 0.2).toFixed(3));
  if (ratio <= 4.0) return Number((-0.3 + (ratio - 2.0) * (0.1 / 2.0)).toFixed(3));
  return -0.2;
}

export function getRoofCp(h: number, L: number, theta: number) {
  if (L === 0) return { "h/2": -0.9, "h": -0.9, "2h": -0.5, ">2h": -0.3 };
  const hl = h / L;
  let zones: Record<string, number> = {};

  if (theta <= 10) {
    if (hl <= 0.25) zones = { "h/2": -0.9, "h": -0.9, "2h": -0.5, ">2h": -0.3 };
    else if (hl <= 0.5) zones = { "h/2": -1.3, "h": -0.7, "2h": -0.7, ">2h": -0.7 };
    else zones = { "h/2": -1.3, "h": -1.0, "2h": -0.7, ">2h": -0.7 };
  } else if (theta <= 20) {
    zones = { "h/2": -0.9, "h": -0.7, "2h": -0.3, ">2h": -0.3 };
  } else {
    zones = { "h/2": -0.7, "h": -0.5, "2h": -0.3, ">2h": -0.3 };
  }
  return zones;
}

export function calcWindPressure(qz: number, G: number, Cp: number, qi: number, GCpi: number, sign: number) {
  return Number((qz * G * Cp - qi * GCpi * sign).toFixed(3));
}
