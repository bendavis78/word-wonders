// The six places. Each scene is drawn on a 1600x1000 board; phones see roughly x 570-1030,
// so the monument sits in the middle and the sides carry atmosphere.
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const grad = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
const sky = id => `<rect width="1600" height="1000" fill="url(#${id})"/>`;
const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const r = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
const cloud = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${f}"><path d="M0 40C-6 18 22 8 38 18C46-8 92-10 102 14C122 2 150 14 146 40Z"/></g>`;

const camel = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${f}" d="M10 46C12 30 26 28 34 24C40 8 56 8 62 24C72 27 80 32 88 31C96 28 97 14 101 4C104-3 118-1 124 4L122 10L111 12C110 30 104 48 88 52L87 98L82 98L80 60L74 58L72 98L67 98L66 58L36 58L34 98L29 98L27 60L22 58L18 98L13 98L14 60Z"/><path fill="#c8372d" d="M33 25C40 10 56 10 63 25L66 42L31 42Z"/></g>`;
const palm = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${f}" stroke-linecap="round"><path stroke-width="11" d="M0 0C6-60 0-110 16-170"/>${[[-90, -190, -96, -128], [-60, -232, -80, -196], [90, -230, 112, -172], [70, -190, 92, -120], [10, -245, 60, -236], [-20, -190, -50, -112]].map(c => `<path stroke-width="13" d="M16-170Q${c[0] / 1.4} ${c[1]} ${c[2]} ${c[3]}"/>`).join('')}</g>`;
const pyramid = (x, y, w, h, lit, dark, course) => {
  const m = x + w * .42;
  return p(`M${x} ${y}L${x + w / 2} ${y - h}L${m + w * .22} ${y}Z`, lit) + p(`M${x + w / 2} ${y - h}L${x + w} ${y}L${m + w * .22} ${y}Z`, dark) +
    many(9, i => { const t = (i + 1) / 10, yy = y - h * t; return `<path d="M${x + w / 2 * t} ${yy}L${m + w * .22 + (x + w / 2 - m - w * .22) * t} ${yy}" stroke="${course}" stroke-width="2"/>`; });
};
const cypress = (x, y, h, a, b) => p(`M${x} ${y}C${x - h * .17} ${y - h * .2} ${x - h * .1} ${y - h * .75} ${x} ${y - h}C${x + h * .1} ${y - h * .75} ${x + h * .17} ${y - h * .2} ${x} ${y}Z`, a) + p(`M${x} ${y}C${x + h * .03} ${y - h * .4} ${x + h * .02} ${y - h * .8} ${x} ${y - h}C${x + h * .1} ${y - h * .75} ${x + h * .17} ${y - h * .2} ${x} ${y}Z`, b);

function gizaArt() {
  return `<defs>${grad('gz', '#e8643c', '#f9a855', '#fee3a6')}${grad('gd', '#e9a04a', '#b9622d')}</defs>${sky('gz')}
  <circle cx="1010" cy="400" r="150" fill="#fff1c4" opacity=".35"/><circle cx="1010" cy="400" r="98" fill="#fff4d2"/>
  ${cloud(180, 170, 1.5, '#f7b26c')}${cloud(1240, 120, 1.8, '#f59a58')}${cloud(620, 90, .9, '#f7a45f')}
  ${pyramid(190, 610, 400, 260, '#eaa95c', '#b5673a', '#d08d47')}${pyramid(1020, 610, 340, 210, '#eaa95c', '#b5673a', '#d08d47')}
  ${pyramid(520, 640, 560, 385, '#f7c572', '#a9552f', '#dfa152')}
  ${p('M800 255L761 308L772 314L786 306L798 318L818 306L836 316L843 309Z', '#fff0cf')}
  ${p('M0 610C260 560 420 640 700 618S1200 570 1600 625V1000H0Z', '#dd8f43')}
  ${p('M0 690C300 610 560 720 860 676S1340 640 1600 700V1000H0Z', 'url(#gd)')}
  ${camel(620, 588, .8, '#5b2a1c')}${camel(735, 592, .8, '#5b2a1c')}${camel(850, 588, .8, '#5b2a1c')}${camel(965, 580, .8, '#5b2a1c')}
  ${p('M0 820C260 730 520 850 900 800S1400 760 1600 830V1000H0Z', '#8f4425')}
  ${palm(330, 810, 1.25, '#4d2418')}${palm(410, 830, .9, '#4d2418')}${palm(1330, 800, 1.35, '#4d2418')}
  ${p('M0 920C400 850 700 940 1000 905S1500 880 1600 920V1000H0Z', '#5f2b1b')}`;
}
function chichenArt() {
  const steps = many(9, i => { const w = 470 - i * 38, y = 640 - i * 36, x = 800 - w / 2; return r(x, y - 36, w, 36, '#e9dcb4') + r(x + w * .72, y - 36, w * .28, 36, '#b39c70') + r(x, y - 36, w, 6, '#fbf3d6') + many(4, j => r(x + 14 + j * w * .075, y - 23, w * .045, 13, '#cdbb8c')); });
  const canopy = (y, s, f, k) => p(`M0 1000V${y}` + many(20, i => `q${40} ${-s - ((i * 37 + k) % 5) * 9} 80 0`) + 'V1000Z', f);
  const leaf = (x, y, a, s, f) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0C60-50 170-46 230 0C170 46 60 50 0 0Z" fill="${f}"/><path d="M0 0H220M50 0L80-30M50 0L80 30M95 0L130-32M95 0L130 32M140 0L170-24M140 0L170 24" stroke="#0a4b3c" stroke-width="4" fill="none"/></g>`;
  return `<defs>${grad('cz', '#1aa5a0', '#8fd8b8', '#fdeaa0')}</defs>${sky('cz')}
  <circle cx="620" cy="250" r="78" fill="#fff6c9"/>${cloud(250, 130, 1.6, '#c9efd2')}${cloud(1150, 190, 1.9, '#c0ead0')}${cloud(880, 80, .9, '#9fdfc7')}
  ${canopy(560, 60, '#5cb98a', 2)}${canopy(610, 66, '#2f9470', 7)}
  ${steps}${r(755, 316, 90, 324, '#cbb884')}${many(27, i => r(755, 316 + i * 12, 90, 5, '#fbf3d6'))}${r(743, 316, 13, 324, '#fbf3d6')}${r(844, 316, 13, 324, '#a48d62')}
  ${r(722, 252, 156, 64, '#e9dcb4')}${r(838, 252, 40, 64, '#b39c70')}${r(712, 240, 176, 14, '#fbf3d6')}${r(780, 266, 40, 50, '#4a3a28')}${r(742, 270, 18, 46, '#6d5a3d')}
  ${p('M0 640H1600V1000H0Z', '#7cc26a')}${p('M690 640H910L1010 1000H590Z', '#e8d79c')}
  ${p('M0 700C300 660 420 760 560 740L480 1000H0ZM1600 700C1320 660 1180 760 1040 740L1130 1000H1600Z', '#2f9470')}
  ${canopy(860, 50, '#116650', 4)}
  ${leaf(560, 990, -118, 1, '#1c8a63')}${leaf(530, 1000, -75, 1.1, '#2aa676')}${leaf(1050, 1000, -62, 1.1, '#1c8a63')}${leaf(1080, 1000, -108, 1, '#2aa676')}
  ${leaf(20, 980, -50, 1.7, '#1c8a63')}${leaf(150, 1000, -80, 1.5, '#2aa676')}${leaf(1580, 980, -130, 1.7, '#1c8a63')}${leaf(1430, 1000, -100, 1.5, '#2aa676')}
  <g transform="translate(1180 560)"><path d="M0 130C-20 60 10 10 60 10C100 10 104 60 84 100L60 190L40 186L46 130Z" fill="#15202b"/><path d="M52 14C84 10 92 50 66 62C46 60 42 36 52 14Z" fill="#fff3c0"/><path d="M80 18C140-6 190 20 196 58C160 44 120 50 84 48Z" fill="#ff9d1e"/><path d="M174 28C190 34 196 46 196 58L176 50Z" fill="#15202b"/><circle cx="68" cy="32" r="6" fill="#15202b"/><path d="M-60 142H240" stroke="#5a3a20" stroke-width="12" stroke-linecap="round"/></g>`;
}
function wallArt() {
  const pts = [[430, 690], [560, 610], [660, 560], [760, 470], [820, 410], [930, 440], [1010, 380], [1130, 320], [1240, 350], [1370, 270]];
  const seg = pts.slice(1).map((b, i) => {
    const a = pts[i], h = 54 - i * 4, n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 17);
    return p(`M${a}L${b}V${b[1] + h}L${a[0]} ${a[1] + h}Z`, '#e3c088') + p(`M${a[0]} ${a[1] + h * .55}L${b[0]} ${b[1] + h * .55}V${b[1] + h}L${a[0]} ${a[1] + h}Z`, '#b98754') +
      many(n, j => { const t = (j + .2) / n; return r(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 9, 9, 13, '#f4d9a4'); });
  }).join('');
  const tower = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M-46 80L-40-40H40L46 80Z', '#efce95')}${p('M12-40H40L46 80H12Z', '#b07a4a')}${many(3, i => p(`M${-30 + i * 24} 6V-8a7 7 0 0 1 14 0V6Z`, '#5a3425'))}${r(-46, -50, 92, 12, '#f9e3b4')}${many(6, i => r(-46 + i * 16, -62, 11, 14, '#f4d9a4'))}${p('M-34-62C-20-70-14-84-12-92H12C14-84 20-70 34-62Z', '#b8322a')}${r(-14, -97, 28, 6, '#7f1f1c')}</g>`;
  const ridge = (d, a) => p(d + 'V1000H0Z', a);
  return `<defs>${grad('wz', '#68b9d6', '#c4e6df', '#fff0cd')}</defs>${sky('wz')}
  <circle cx="650" cy="230" r="72" fill="#fff8df"/>${cloud(140, 160, 1.9, '#eaf6ee')}${cloud(880, 130, 1.4, '#e2f3ee')}${cloud(1300, 90, 1.2, '#d5eeea')}
  ${ridge('M0 470L150 360L260 430L420 300L560 420L700 340L860 450L1020 300L1180 400L1370 240L1600 400', '#a3cfd0')}
  ${ridge('M0 560C160 470 280 500 420 430S700 520 860 460S1220 370 1370 350S1530 420 1600 430', '#6fae9f')}
  ${ridge('M0 760C200 700 330 720 430 720C560 650 640 600 760 510S900 470 1010 430S1200 370 1370 320S1540 370 1600 390', '#3f8a6b')}
  ${seg}${tower(820, 402, 1.15)}${tower(1130, 312, .85)}${tower(560, 600, 1.25)}${tower(1370, 262, .7)}
  ${ridge('M0 800C220 700 420 800 640 740S1040 640 1240 660S1500 610 1600 600', '#28704f')}
  ${many(26, i => { const x = 20 + i * 62, y = 830 - Math.sin(i * 1.3) * 26 - (i > 14 ? (i - 14) * 8 : 0), h = 66 + (i * 29) % 40; return p(`M${x} ${y}L${x + 22} ${y - h}L${x + 44} ${y}Z`, i % 2 ? '#1a5a42' : '#1f664a'); })}
  ${ridge('M0 850C300 800 560 870 860 830S1360 790 1600 800', '#134a38')}
  <g transform="translate(150 0)"><path d="M-160 170C-40 190 60 250 190 236" stroke="#5b2f22" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M20 208C60 170 90 170 130 150" stroke="#5b2f22" stroke-width="8" fill="none"/>${[[20, 196], [60, 172], [128, 150], [190, 236], [100, 236], [-40, 184], [150, 210], [-90, 170]].map(([x, y]) => many(5, i => `<circle cx="${x + 13 * Math.cos(i * 1.257)}" cy="${y + 13 * Math.sin(i * 1.257)}" r="10" fill="#f58fa0"/>`) + `<circle cx="${x}" cy="${y}" r="6" fill="#fff0cd"/>`).join('')}</g>`;
}
function petraArt() {
  const col = (x, y, h, w) => r(x, y, w, h, '#f6b58d') + r(x + w * .6, y, w * .4, h, '#b8583f') + r(x - 4, y - 9, w + 8, 10, '#ffd2ad') + r(x - 4, y + h - 6, w + 8, 8, '#ffd2ad');
  return `<defs>${grad('pz', '#4fb0c4', '#fbe2b8')}${grad('pf', '#f0a07b', '#cf6a4b')}${grad('pg', '#e8996c', '#a54a36')}</defs>${sky('pz')}
  ${p('M0 0H1600V1000H0Z', '#c65f46')}${p('M560 0H1060L1100 120V760H520V120Z', 'url(#pf)')}
  ${p('M560 0C620 60 700 40 800 70S1000 40 1060 0Z', 'url(#pz)')}
  ${many(7, i => `<path d="M520 ${120 + i * 26}C640 ${100 + i * 26} 900 ${160 + i * 22} 1100 ${110 + i * 26}" stroke="#e08a66" stroke-width="5" fill="none"/>`)}
  ${r(600, 200, 400, 500, '#d9795a')}${r(600, 200, 400, 14, '#ffd2ad')}
  ${r(612, 268, 376, 150, '#8f3a2e')}
  ${p('M606 268V250L690 206V268ZM994 268V250L910 206V268Z', '#ffc79f')}${col(622, 278, 134, 18)}${col(664, 278, 134, 18)}${col(918, 278, 134, 18)}${col(960, 278, 134, 18)}
  ${p('M738 262L800 196L862 262Z', '#ffc79f')}${p('M800 196L862 262H820Z', '#c96a4b')}<circle cx="800" cy="186" r="14" fill="#ffd2ad"/>${r(736, 262, 128, 12, '#ffd2ad')}
  ${r(744, 274, 112, 144, '#e28a66')}${col(748, 284, 128, 16)}${col(836, 284, 128, 16)}${p('M784 418V330a16 16 0 0 1 32 0V418Z', '#6b2a25')}
  ${r(596, 418, 408, 16, '#ffd2ad')}${p('M650 470L800 422L950 470Z', '#ffc79f')}${p('M800 422L950 470H850Z', '#c96a4b')}${r(596, 468, 408, 18, '#ffd2ad')}
  ${r(612, 486, 376, 214, '#8f3a2e')}${[624, 676, 728, 852, 904, 956].map(x => col(x, 497, 200, 22)).join('')}
  ${p('M768 700V556H832V700Z', '#3d1517')}${r(760, 546, 80, 12, '#ffd2ad')}
  ${r(580, 700, 440, 12, '#ffd2ad')}${r(560, 712, 480, 12, '#d9795a')}
  ${p('M0 724H1600V1000H0Z', 'url(#pg)')}${p('M700 724H900L1010 1000H590Z', '#f3b285')}
  ${camel(655, 686, .62, '#4a1c1c')}${camel(890, 690, .62, '#4a1c1c')}
  ${p('M0 0H620C560 120 600 260 540 380S590 640 520 780S560 920 500 1000H0Z', '#8c3530')}${p('M0 0H500C470 160 520 280 440 420S500 700 420 820S440 940 400 1000H0Z', '#6a2428')}${p('M0 0H330C360 200 300 330 320 480S250 760 290 1000H0Z', '#4a171f')}
  ${p('M1600 0H1000C1050 130 1010 250 1060 390S1020 640 1080 770S1050 920 1100 1000H1600Z', '#a8443a')}${p('M1600 0H1120C1150 170 1090 300 1160 430S1110 700 1180 830S1160 950 1200 1000H1600Z', '#7d2d2c')}${p('M1600 0H1290C1260 180 1310 330 1280 500S1350 770 1310 1000H1600Z', '#54191f')}
  ${many(6, i => `<path d="M0 ${130 + i * 150}C140 ${90 + i * 150} 220 ${170 + i * 150} 300 ${120 + i * 150}M1300 ${120 + i * 150}C1400 ${170 + i * 150} 1500 ${90 + i * 150} 1600 ${130 + i * 150}" stroke="#7d2d2c" stroke-width="9" fill="none"/>`)}`;
}
function tajArt() {
  const W = '#fffaf0', S = '#e3b9ae', D = '#a5636a', dome = (x, y, w) => p(`M${x - w * .42} ${y}C${x - w * .66} ${y - w * .5} ${x - w * .3} ${y - w * .82} ${x} ${y - w * 1.12}C${x + w * .3} ${y - w * .82} ${x + w * .66} ${y - w * .5} ${x + w * .42} ${y}Z`, W) + p(`M${x + w * .1} ${y}C${x + w * .26} ${y - w * .5} ${x + w * .14} ${y - w * .86} ${x} ${y - w * 1.12}C${x + w * .3} ${y - w * .82} ${x + w * .66} ${y - w * .5} ${x + w * .42} ${y}Z`, S) + r(x - 2, y - w * 1.12 - w * .2, 4, w * .22, '#d6952f') + `<circle cx="${x}" cy="${y - w * 1.17}" r="${w * .035}" fill="#d6952f"/>`;
  const arch = (x, y, w, h, f) => p(`M${x} ${y}V${y - h * .62}C${x} ${y - h * .85} ${x + w * .36} ${y - h * .9} ${x + w / 2} ${y - h}C${x + w * .64} ${y - h * .9} ${x + w} ${y - h * .85} ${x + w} ${y - h * .62}V${y}Z`, f);
  const min = (x, s) => `<g transform="translate(${x} 610) scale(${s})">${p('M-13 0L-9-280H9L13 0Z', W)}${p('M3 0V-280H9L13 0Z', S)}${[0, -100, -195, -280].map(y => r(-16, y - 6, 32, 9, W) + r(-16, y + 2, 32, 4, D)).join('')}${dome(0, -292, 28)}</g>`;
  const taj = `${min(585, 1)}${min(1015, 1)}${min(520, .8)}${min(1080, .8)}
  ${r(640, 430, 320, 180, W)}${p('M640 430L616 450V610H640Z', '#fff')}${p('M960 430L984 450V610H960Z', S)}${r(896, 430, 64, 180, '#f3d6ca')}
  ${dome(690, 424, 66)}${dome(910, 424, 66)}${r(732, 356, 136, 60, W)}${r(812, 356, 56, 60, '#f3d6ca')}${dome(800, 358, 160)}
  ${r(736, 394, 128, 216, '#fff')}${r(736, 394, 128, 6, D)}${arch(752, 610, 96, 190, D)}${arch(764, 610, 72, 150, '#7b3f4d')}
  ${[656, 696, 876, 916].map(x => arch(x, 520, 28, 62, D) + arch(x, 604, 28, 66, D)).join('')}${r(560, 604, 480, 20, W)}${r(560, 618, 480, 8, S)}`;
  return `<defs>${grad('tz', '#f27f7b', '#fbb795', '#ffe8bf')}${grad('tw', '#f5a68d', '#3f8f98')}<g id="tj">${taj}</g><clipPath id="tc"><path d="M700 690H900L985 1000H615Z"/></clipPath></defs>${sky('tz')}
  <circle cx="1110" cy="330" r="86" fill="#fff3cf"/>${cloud(200, 190, 1.7, '#fbc6a6')}${cloud(1270, 150, 1.6, '#f9a78e')}${cloud(560, 90, 1, '#f79c88')}
  <g fill="none" stroke="#8d3b48" stroke-width="5" stroke-linecap="round"><path d="M560 210q14-14 24 0q10-14 24 0M620 176q12-12 20 0q8-12 20 0M980 170q14-14 24 0q10-14 24 0"/></g>
  ${p('M0 610C200 560 380 590 520 600H1080C1250 590 1400 560 1600 610V700H0Z', '#d98a7c')}
  <use href="#tj"/>${r(0, 626, 1600, 374, '#2d7f66')}${r(0, 626, 1600, 34, '#eab08f')}
  ${p('M676 660H924L1040 1000H560Z', '#f8d6b4')}${p('M700 690H900L985 1000H615Z', 'url(#tw)')}
  <g clip-path="url(#tc)" opacity=".5"><use href="#tj" transform="translate(0 1300) scale(1 -1)"/></g>${many(6, i => r(720 - i * 14, 760 + i * 38, 80 + i * 12, 3, '#ffe8bf') + r(830, 780 + i * 36, 50 + i * 12, 3, '#ffe8bf'))}
  ${[[640, 720, 110], [600, 810, 160], [545, 940, 230], [960, 720, 110], [1000, 810, 160], [1055, 940, 230]].map(a => cypress(...a, '#1f6b57', '#0f4a42')).join('')}
  ${many(9, i => cypress(60 + i * 52, 690 + (i % 3) * 10, 120 + (i * 31) % 50, '#256f5a', '#16544a') + cypress(1540 - i * 52, 690 + (i % 3) * 10, 120 + (i * 31) % 50, '#256f5a', '#16544a'))}
  ${many(24, i => { const x = i < 12 ? 20 + i * 42 : 1590 - (i - 12) * 42, y = 860 + (i * 47) % 110; return `<circle cx="${x}" cy="${y}" r="17" fill="${i % 3 ? '#ef5a6f' : '#ffd36b'}"/><circle cx="${x - 4}" cy="${y - 4}" r="8" fill="${i % 3 ? '#ff94a0' : '#fff0c0'}"/>`; })}`;
}
function hengeArt() {
  const stone = (x, y, w, h, k = 0) => p(`M${x} ${y}L${x + 5 + k} ${y - h + 6}Q${x + w / 2} ${y - h - 6} ${x + w - 6} ${y - h + 4}L${x + w + 3} ${y}Z`, '#5d7f8f') + p(`M${x + w * .45} ${y}L${x + w * .52} ${y - h}L${x + w - 6} ${y - h + 4}L${x + w + 3} ${y}Z`, '#2c4a5c') + p(`M${x} ${y}L${x + 5 + k} ${y - h + 6}L${x + 13 + k} ${y - h + 3}L${x + 9} ${y}Z`, '#cfe6dc');
  const lintel = (x, y, w, h) => p(`M${x} ${y}L${x + 4} ${y - h}L${x + w - 3} ${y - h + 3}L${x + w} ${y}Z`, '#6d909c') + p(`M${x + 4} ${y - h}L${x + w - 3} ${y - h + 3}L${x + w - 8} ${y - h + 11}L${x + 6} ${y - h + 9}Z`, '#dff0e2') + p(`M${x} ${y}L${x + 1} ${y - 9}H${x + w}V${y}Z`, '#2c4a5c');
  const small = (x, s) => `<g transform="translate(${x} 640) scale(${s})">${stone(0, 0, 42, 150)}${stone(80, 0, 42, 150)}${lintel(-6, -148, 136, 30)}</g>`;
  return `<defs>${grad('hz', '#0b2a4a', '#1f6d7e', '#8fd0b4')}${grad('hg', '#2f7a63', '#0c3338')}</defs>${sky('hz')}
  ${many(90, i => `<circle cx="${(i * 397) % 1600}" cy="${(i * 211) % 470}" r="${1.4 + (i % 4) * .8}" fill="#f4fbe6" opacity="${.45 + (i % 5) * .13}"/>`)}
  ${p('M0 330C260 180 420 380 700 240S1200 130 1600 260V200C1240 60 960 160 700 170S260 90 0 240Z', '#5fd6a5', 'opacity=".22"')}
  <circle cx="800" cy="300" r="150" fill="#fdf7d5" opacity=".16"/><circle cx="800" cy="300" r="104" fill="#fdf7d5"/><circle cx="768" cy="276" r="17" fill="#e6e0b6"/><circle cx="832" cy="322" r="25" fill="#e6e0b6"/><circle cx="816" cy="252" r="10" fill="#e6e0b6"/>
  ${p('M0 610C300 540 500 600 800 585S1300 540 1600 600V1000H0Z', '#1f5f63')}
  ${small(300, .85)}${small(440, 1)}${small(1050, 1)}${small(1200, .85)}
  ${p('M0 640C300 610 600 650 900 632S1400 620 1600 645V1000H0Z', 'url(#hg)')}
  ${stone(600, 690, 66, 262)}${stone(712, 690, 62, 262, 4)}${lintel(588, 432, 200, 50)}
  ${stone(830, 690, 62, 262, 3)}${stone(940, 690, 66, 262)}${lintel(818, 432, 200, 50)}
  ${p('M1060 720L1072 690L1200 684L1216 720Z', '#5d7f8f')}${p('M1072 690L1200 684L1204 694L1076 700Z', '#cfe6dc')}${p('M440 716L452 684L540 690L552 716Z', '#5d7f8f')}${p('M452 684L540 690L538 698L454 694Z', '#cfe6dc')}
  ${p('M560 690H1050L1150 790H440Z', '#0c3338', 'opacity=".45"')}
  ${many(80, i => { const x = (i * 53) % 1600, y = 800 + (i * 71) % 190; return `<path d="M${x} ${y}q-6-22-14-30M${x} ${y}q0-24 3-36M${x} ${y}q8-20 16-26" stroke="${i % 3 ? '#1f6b5c' : '#3f9a7a'}" stroke-width="4" fill="none" stroke-linecap="round"/>`; })}
  ${many(18, i => `<circle cx="${40 + i * 90}" cy="${860 + (i * 67) % 120}" r="6" fill="#ffe58a"/>`)}`;
}

// tile: found letters and the swipe line. ink: text on paper. paper: panels.
const PLACES = [
  { id: 'giza', name: 'Giza', where: 'Egypt', art: gizaArt, tile: '#b3271e', ink: '#43190f', paper: '#fff3da', deep: '#5f2b1b',
    facts: ['The Great Pyramid was built for the pharaoh Khufu around 2560 BC.', 'It held the record as the tallest structure people had ever built for about 3,800 years.', 'Around 2.3 million blocks of stone went into the Great Pyramid.', 'Its four sides line up with north, south, east and west to within a fraction of a degree.', 'The pyramids once wore a smooth white limestone skin. Khafre’s pyramid still has some at its tip.', 'Of the seven wonders of the ancient world, it is the only one still largely standing.'] },
  { id: 'chichen', name: 'Chichén Itzá', where: 'Mexico', art: chichenArt, tile: '#c4451c', ink: '#0c3a30', paper: '#fdf8df', deep: '#116650',
    facts: ['El Castillo has four stairways of 91 steps. Add the top platform and you get 365.', 'Around the equinoxes, a shadow like a gliding serpent appears along the north stairway.', 'Clap at the foot of the stairs and the echo comes back as a chirp, a little like a quetzal.', 'Its Great Ball Court is the largest known in ancient Mesoamerica.', 'An older, smaller pyramid is hidden inside, with a red jaguar throne in it.', 'The name means “at the mouth of the well of the Itza”.'] },
  { id: 'wall', name: 'Great Wall', where: 'China', art: wallArt, tile: '#b8322a', ink: '#153d33', paper: '#fff8e6', deep: '#134a38',
    facts: ['It is many walls, not one, built and rebuilt over more than 2,000 years.', 'Most of the wall that visitors walk on today dates from the Ming dynasty.', 'Ming builders mixed sticky rice into their mortar, which helped it last.', 'Watchtowers passed warnings along with smoke by day and fire by night.', 'A Chinese survey put all the sections from every dynasty at about 21,000 km.', 'Despite the legend, you cannot see it from the Moon with the naked eye.'] },
  { id: 'petra', name: 'Petra', where: 'Jordan', art: petraArt, tile: '#0f7280', ink: '#4a171f', paper: '#fff0e0', deep: '#4a171f',
    facts: ['Petra was the capital of the Nabataeans, who grew rich on incense and spices.', 'You reach it through the Siq, a narrow gorge more than a kilometre long.', 'The Treasury is carved straight into the sandstone cliff and stands about 40 metres tall.', 'Dams, channels and cisterns caught rare floods and kept a desert city in water.', 'Few outside the region knew where it was until Johann Burckhardt visited in 1812.', 'A poem of 1845 called it “a rose-red city half as old as time”.'] },
  { id: 'taj', name: 'Taj Mahal', where: 'India', art: tajArt, tile: '#a82a48', ink: '#4b1b2b', paper: '#fff6ea', deep: '#0f4a42',
    facts: ['Shah Jahan built it in memory of his wife Mumtaz Mahal, who died in 1631.', 'About 20,000 people are thought to have worked on it.', 'The four minarets lean slightly outward, so they would fall away from the tomb.', 'Its flowers are inlaid with jasper, jade, turquoise and other stones.', 'The white marble seems to change colour with the light, from pink at dawn to gold at dusk.', 'The top of the dome is about 73 metres above the ground.'] },
  { id: 'henge', name: 'Stonehenge', where: 'England', art: hengeArt, tile: '#0f6b62', ink: '#0b2a3a', paper: '#f4f8e6', deep: '#0c3338',
    facts: ['Stonehenge was built in stages, starting around 3000 BC.', 'The smaller bluestones came from west Wales, more than 200 km away.', 'It lines up with sunrise at the summer solstice and sunset at the winter one.', 'The lintels lock on with joints borrowed from carpentry.', 'The big sarsen stones weigh around 25 tonnes on average.', 'In 2020, researchers traced most of the sarsens to woods about 25 km away.'] },
];
const sceneSVG = pl => `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${pl.art()}</svg>`;
