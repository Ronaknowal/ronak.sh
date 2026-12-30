import { place, poly, transform } from './geom.js';
import { line, tone } from './palette.js';

/* An implanted optical fibre for optogenetics, seen from the side: the light-guiding fibre (a glass
 * core in its cladding, `width` across, default 2) runs down from a ceramic ferrule and ends in a
 * flat, cleaved tip; out of the tip spreads a cone of light that fades with depth.
 * Frame: the fibre's tip at (0, 0), the fibre rising along -y (turn it with `at.rotate`; 0 = pointing
 * straight down).  `length` is the bare fibre below the ferrule (default 30); the ferrule is
 * `ferrule` long (default 22) and 3 × `width` across, with a short sleeve and the patch cord leaving
 * its top.  `light` draws the cone `light` units deep (0 = none) in `lightColour`; its half-angle is
 * `spread` degrees (default 17: a fibre of numerical aperture 0.39 in tissue of refractive index
 * about 1.36 gives asin(0.39 / 1.36) ≈ 17°; scattering widens and shortens the real cone).
 * Landmarks (opticFibrePoint): tip, top (the patch cord's end), ferrule (the ferrule's lower face,
 * centre), light (the middle of the cone's far edge), lightLeft, lightRight (the far edge's ends).
 * Scale: a typical fibre is 0.2 mm across in a ferrule 1.25 mm across; drawn at about that ratio,
 * but thicker than it is against the tissue it lies in. */

const pts = ({ length = 30, ferrule = 22, light = 0, spread = 17, width = 2 }) => {
  const h = light * Math.tan(spread * Math.PI / 180) + width / 2;
  return { tip: [0, 0], top: [0, -length - ferrule - 12], ferrule: [0, -length], light: [0, light], lightLeft: [-h, light], lightRight: [h, light] };
};
export const opticFibrePoint = (name, at, opts = {}) => place(pts(opts)[name] ?? [0, 0], at);

export function OpticFibre({ at, length = 30, ferrule = 22, width = 2, light = 0, spread = 17, lightColour = tone.ink, lightOpacity = 0.32, stroke = tone.outline, glass = tone.pale, ceramic = tone.white }) {
  const w = width / 2, F = 1.5 * width, top = -length - ferrule;
  const h = light * Math.tan(spread * Math.PI / 180) + w;
  const gid = `ofl-${Math.round(light * 10)}-${Math.round(spread)}`;
  return <g transform={transform(at)}>
    {light > 0 && <>
      <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={lightColour} stopOpacity={lightOpacity} />
        <stop offset="1" stopColor={lightColour} stopOpacity={0} />
      </linearGradient></defs>
      <path d={`${poly([[-w, 0], [w, 0], [h, light], [-h, light]], true)}`} fill={`url(#${gid})`} stroke="none" />
      <path d={`M${-w} 0L${-h} ${light * 0.85}M${w} 0L${h} ${light * 0.85}`} fill="none" stroke={lightColour} strokeOpacity={0.45} strokeDasharray="1.5 1.5" {...line(0.6)} />
    </>}
    {/* the bare fibre: cladding outline and the core down its middle */}
    <path d={poly([[-w, 0], [w, 0], [w, -length], [-w, -length]], true)} fill={tone.fluid} stroke={glass} {...line(0.8)} />
    <path d={`M0 ${-0.3}L0 ${-length}`} fill="none" stroke={glass} strokeOpacity={0.6} {...line(0.6)} />
    {/* the ceramic ferrule, its sleeve and the patch cord */}
    <path d={poly([[-F, -length], [F, -length], [F, top], [-F, top]], true)} fill={ceramic} stroke={stroke} {...line(0.9)} />
    <path d={`M${-F} ${-length - ferrule * 0.25}L${F} ${-length - ferrule * 0.25}`} fill="none" stroke={tone.faint} {...line(0.6)} />
    <path d={poly([[-F - 0.8, top + ferrule * 0.35], [F + 0.8, top + ferrule * 0.35], [F + 0.8, top - 4], [-F - 0.8, top - 4]], true)} fill={tone.skin} stroke={stroke} {...line(0.8)} />
    <path d={`M0 ${top - 4}L0 ${top - 12}`} fill="none" stroke={stroke} {...line(1.6)} />
  </g>;
}
