/* LayerCut Pro Built-in Vector Assets Library (Vector-only) */
(() => {
  'use strict';
  const svgUrl = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());
  const raw = [
    // HUD
    {
      id: 'vec_rec_hud', name: 'Camera REC HUD', cat: 'HUD', w: 720, h: 405,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 405"><g fill="none" stroke="#F2F2F2" stroke-width="4" stroke-linecap="round"><path d="M36 90V36h54M684 90V36h-54M36 315v54h54M684 315v54h-54"/><path d="M342 202.5h36M360 184.5v36" stroke="#B4FF39" stroke-width="3"/></g><circle cx="62" cy="62" r="9" fill="#FF3B30"/><text x="80" y="68" fill="#F2F2F2" font-family="monospace" font-size="20" font-weight="700">REC 4K·60</text><text x="580" y="352" fill="#B4FF39" font-family="monospace" font-size="16" font-weight="700">F2.8 ISO 400</text></svg>'
    },
    {
      id: 'vec_reticle', name: 'Target Reticle', cat: 'HUD', w: 512, h: 512,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><g fill="none" stroke="#B4FF39" stroke-width="6"><circle cx="256" cy="256" r="168" stroke-dasharray="28 16"/><circle cx="256" cy="256" r="106" stroke="#F2F2F2" stroke-width="3"/><path d="M256 44v64M256 404v64M44 256h64M404 256h64" stroke-width="7"/><circle cx="256" cy="256" r="10" fill="#B4FF39"/></g></svg>'
    },
    {
      id: 'vec_eq_bars', name: 'Audio Equalizer', cat: 'HUD', w: 640, h: 240,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 240"><g fill="#B4FF39"><rect x="44" y="85" width="22" height="70" rx="11"/><rect x="82" y="55" width="22" height="130" rx="11"/><rect x="120" y="27.5" width="22" height="185" rx="11"/><rect x="158" y="72.5" width="22" height="95" rx="11"/><rect x="196" y="15" width="22" height="210" rx="11"/><rect x="234" y="40" width="22" height="160" rx="11"/><rect x="272" y="65" width="22" height="110" rx="11"/><rect x="310" y="22.5" width="22" height="195" rx="11"/><rect x="348" y="50" width="22" height="140" rx="11"/><rect x="386" y="77.5" width="22" height="85" rx="11"/><rect x="424" y="32.5" width="22" height="175" rx="11"/><rect x="462" y="60" width="22" height="120" rx="11"/><rect x="500" y="25" width="22" height="190" rx="11"/><rect x="538" y="67.5" width="22" height="105" rx="11"/><rect x="576" y="87.5" width="22" height="65" rx="11"/></g></svg>'
    },
    {
      id: 'vec_radar_sweep', name: 'Sonar Scope Grid', cat: 'HUD', w: 512, h: 512,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><g fill="none" stroke="#39D0FF" stroke-width="3" opacity=".85"><circle cx="256" cy="256" r="210"/><circle cx="256" cy="256" r="144" stroke-dasharray="10 8"/><circle cx="256" cy="256" r="76"/><path d="M256 26v460M26 256h460" opacity=".45"/></g><path d="M256 256L416 116A210 210 0 01466 256Z" fill="#B4FF39" opacity=".32"/><circle cx="256" cy="256" r="8" fill="#B4FF39"/></svg>'
    },

    // FRAMES
    {
      id: 'vec_corners', name: 'Cinema Crop Frame', cat: 'Frames', w: 720, h: 405,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 405"><g fill="none" stroke="#F2F2F2" stroke-width="3" opacity=".9"><rect x="28" y="28" width="664" height="349" rx="14" stroke-dasharray="14 10"/><path d="M240 202.5h240M360 120v165" stroke="#B4FF39" stroke-width="2" opacity=".7"/></g></svg>'
    },
    {
      id: 'vec_hex_frame', name: 'Cyber Hex Frame', cat: 'Frames', w: 512, h: 512,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><polygon points="256,36 446,146 446,366 256,476 66,366 66,146" fill="none" stroke="#B4FF39" stroke-width="14" stroke-linejoin="round"/><polygon points="256,74 414,166 414,346 256,438 98,346 98,166" fill="none" stroke="#F2F2F2" stroke-width="4" opacity=".65"/></svg>'
    },
    {
      id: 'vec_lower_third', name: 'Glass Lower Third', cat: 'Frames', w: 720, h: 180,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 180"><rect x="24" y="24" width="672" height="132" rx="22" fill="rgba(18,18,18,0.88)" stroke="#2E2E2E" stroke-width="4"/><rect x="44" y="46" width="12" height="88" rx="6" fill="#B4FF39"/><rect x="80" y="54" width="320" height="24" rx="8" fill="#F2F2F2"/><rect x="80" y="96" width="210" height="16" rx="6" fill="#929292"/></svg>'
    },
    {
      id: 'vec_polaroid', name: 'Instant Print Frame', cat: 'Frames', w: 512, h: 600,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 600"><path fill-rule="evenodd" d="M36 28h440a20 20 0 0120 20v504a20 20 0 01-20 20H36a20 20 0 01-20-20V48a20 20 0 0120-20zm28 42h384v372H64V70z" fill="#F2F2F2"/><rect x="64" y="70" width="384" height="372" fill="none" stroke="#181818" stroke-width="6"/></svg>'
    },
    {
      id: 'vec_film_strip', name: '35mm Film Gate', cat: 'Frames', w: 720, h: 405,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 405"><path fill-rule="evenodd" d="M0 0h720v405H0zm86 38h548v329H86z" fill="#111111"/><g fill="#F2F2F2" opacity=".9"><rect x="24" y="24" width="32" height="44" rx="6"/><rect x="24" y="92" width="32" height="44" rx="6"/><rect x="24" y="160" width="32" height="44" rx="6"/><rect x="24" y="228" width="32" height="44" rx="6"/><rect x="24" y="296" width="32" height="44" rx="6"/><rect x="664" y="24" width="32" height="44" rx="6"/><rect x="664" y="92" width="32" height="44" rx="6"/><rect x="664" y="160" width="32" height="44" rx="6"/><rect x="664" y="228" width="32" height="44" rx="6"/><rect x="664" y="296" width="32" height="44" rx="6"/></g></svg>'
    },

    // ARROWS
    {
      id: 'vec_arrow', name: 'Neon Curved Arrow', cat: 'Arrows', w: 512, h: 512,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M74 374C108 202 222 126 392 126" fill="none" stroke="#B4FF39" stroke-width="28" stroke-linecap="round"/><path d="M322 66l114 60-114 60" fill="none" stroke="#B4FF39" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    },
    {
      id: 'vec_loop_arrow', name: 'Orbit Loop Arrow', cat: 'Arrows', w: 512, h: 512,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M116 334C92 222 178 112 314 128c88 10 124 88 90 156-28 56-98 76-152 44" fill="none" stroke="#39D0FF" stroke-width="24" stroke-linecap="round"/><path d="M372 78l44 80-90 14" fill="none" stroke="#39D0FF" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    },
    {
      id: 'vec_double_chev', name: 'Turbo Chevrons', cat: 'Arrows', w: 512, h: 320,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 320"><path d="M56 54l106 106L56 266M200 54l106 106-106 106M344 54l106 106-106 106" fill="none" stroke="#B4FF39" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    },
    {
      id: 'vec_pointer_hand', name: 'Bold Block Arrow', cat: 'Arrows', w: 512, h: 340,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 340"><path d="M40 122h246V48l186 122-186 122v-74H40z" fill="#F2F2F2" stroke="#111111" stroke-width="14" stroke-linejoin="round"/></svg>'
    },

    // SHAPES
    {
      id: 'vec_ring_split', name: 'Segmented Ring', cat: 'Shapes', w: 512, h: 512,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><circle cx="256" cy="256" r="176" fill="none" stroke="#B4FF39" stroke-width="24" stroke-dasharray="150 45"/><circle cx="256" cy="256" r="126" fill="none" stroke="#F2F2F2" stroke-width="10" stroke-dasharray="70 30"/></svg>'
    },
    {
      id: 'vec_globe_wire', name: 'Wireframe Sphere', cat: 'Shapes', w: 512, h: 512,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><g fill="none" stroke="#B4FF39" stroke-width="6"><circle cx="256" cy="256" r="196"/><ellipse cx="256" cy="256" rx="92" ry="196"/><ellipse cx="256" cy="256" rx="196" ry="74"/><path d="M60 256h392M256 60v392"/></g></svg>'
    },
    {
      id: 'vec_star_spark', name: 'Four-Point Sparkle', cat: 'Shapes', w: 512, h: 512,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M256 24C276 178 334 236 488 256 334 276 276 334 256 488 236 334 178 276 24 256 178 236 236 178 256 24Z" fill="#FFFFFF" stroke="#111111" stroke-width="10" stroke-linejoin="round"/></svg>'
    },
    {
      id: 'vec_wave_ribbon', name: 'Smooth Sine Ribbon', cat: 'Shapes', w: 720, h: 240,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 240"><path d="M20 120C110 20 190 20 270 120s160 100 240 0 130-100 190 0" fill="none" stroke="#B4FF39" stroke-width="18" stroke-linecap="round"/><path d="M20 154C110 54 190 54 270 154s160 100 240 0 130-100 190 0" fill="none" stroke="#39D0FF" stroke-width="8" stroke-linecap="round" opacity=".8"/></svg>'
    },

    // BADGES
    {
      id: 'vec_play_badge', name: 'Play Studio Pill', cat: 'Badges', w: 512, h: 512,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><circle cx="256" cy="256" r="200" fill="#141414" stroke="#B4FF39" stroke-width="14"/><path d="M210 166l144 90-144 90z" fill="#B4FF39"/></svg>'
    },
    {
      id: 'vec_live_pill', name: 'LIVE Stream Badge', cat: 'Badges', w: 420, h: 160,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 160"><rect x="16" y="20" width="388" height="120" rx="60" fill="#FF3B30" stroke="#111111" stroke-width="10"/><circle cx="96" cy="80" r="22" fill="#FFFFFF"/><text x="142" y="99" fill="#FFFFFF" font-family="sans-serif" font-size="60" font-weight="900" letter-spacing="4">LIVE</text></svg>'
    },
    {
      id: 'vec_verified_seal', name: 'Verified Star Seal', cat: 'Badges', w: 512, h: 512,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><circle cx="256" cy="256" r="196" fill="#38BDF8" stroke="#111111" stroke-width="14"/><path d="M168 262l58 58 122-128" fill="none" stroke="#FFFFFF" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    },
    {
      id: 'vec_stamp_new', name: 'NEW Stamp Box', cat: 'Badges', w: 460, h: 180,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 180"><rect x="16" y="18" width="428" height="144" rx="24" fill="#0B0B0B" stroke="#B4FF39" stroke-width="12"/><text x="230" y="114" text-anchor="middle" fill="#B4FF39" font-family="sans-serif" font-size="76" font-weight="900" letter-spacing="10">NEW</text></svg>'
    },

    // STICKERS
    {
      id: 'vec_lightning', name: 'Kinetic Bolt', cat: 'Stickers', w: 512, h: 512,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M286 38L108 282h124l-26 192 198-252H272z" fill="#B4FF39" stroke="#080808" stroke-width="14" stroke-linejoin="round"/></svg>'
    },
    {
      id: 'vec_starburst', name: '12-Pt Impact Burst', cat: 'Stickers', w: 512, h: 512,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M486 256L370 286.5 455.2 371 339.4 339.4 371 455.2 286.5 370 256 486 225.5 370 141 455.2 172.6 339.4 56.8 371 142 286.5 26 256 142 225.5 56.8 141 172.6 172.6 141 56.8 225.5 142 256 26 286.5 142 371 56.8 339.4 172.6 455.2 141 370 225.5Z" fill="#FFD60A" stroke="#111" stroke-width="12" stroke-linejoin="round"/></svg>'
    },
    {
      id: 'vec_crown', name: 'Creator Crown', cat: 'Stickers', w: 512, h: 512,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M64 388L46 154l126 98 84-136 84 136 126-98-18 234z" fill="#FFB020" stroke="#F2F2F2" stroke-width="12" stroke-linejoin="round"/><rect x="76" y="408" width="360" height="36" rx="14" fill="#F2F2F2"/><circle cx="256" cy="96" r="18" fill="#B4FF39"/></svg>'
    },
    {
      id: 'vec_bubble', name: 'Comic Speech Bubble', cat: 'Stickers', w: 600, h: 420,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420"><path d="M84 44h432a48 48 0 0148 48v180a48 48 0 01-48 48H220l-92 66 22-66H84a48 48 0 01-48-48V92a48 48 0 0148-48z" fill="#FFFFFF" stroke="#111111" stroke-width="14" stroke-linejoin="round"/></svg>'
    },
    {
      id: 'vec_fire_badge', name: 'Vector Flame', cat: 'Stickers', w: 512, h: 512,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M266 36c28 84-34 114-20 176 40-36 72-78 80-124 62 56 100 132 100 208 0 98-76 176-170 176S86 394 86 296c0-88 64-174 180-260z" fill="#FF6B00" stroke="#111111" stroke-width="14" stroke-linejoin="round"/><path d="M256 244c44 48 64 96 64 134 0 42-28 74-64 74s-64-32-64-74c0-38 20-86 64-134z" fill="#FFD60A"/></svg>'
    },

    // OVERLAYS
    {
      id: 'vec_sunburst', name: 'Anime Speed Rays', cat: 'Overlays', w: 720, h: 720, blend: 'screen',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 720"><g fill="#FFFFFF"><polygon points="500,360 820,360 817,412.1 499.1,375.8"/><polygon points="495.2,396.2 804.3,479.1 788,528.6 490.3,411.3"/><polygon points="481.2,430 758.4,590 729.8,633.6 472.5,443.3"/><polygon points="459,459 685.3,685.3 646.4,720 447.2,469.6"/><polygon points="430,481.2 590,758.4 543.4,781.8 415.8,488.4"/><polygon points="396.2,495.2 479.1,804.3 428,814.9 380.7,498.5"/><polygon points="360,500 360,820 307.9,817 344.2,499.1"/><polygon points="323.8,495.2 240.9,804.3 191.4,788 308.7,490.3"/><polygon points="290,481.2 130,758.4 86.4,729.8 276.7,472.5"/><polygon points="261,459 34.7,685.3 0,646.4 250.4,447.2"/><polygon points="238.8,430 -38.4,590 -61.8,543.4 231.6,415.8"/><polygon points="224.8,396.2 -84.3,479.1 -94.9,428 221.5,380.7"/><polygon points="220,360 -100,360 -97,307.9 220.9,344.2"/><polygon points="224.8,323.8 -84.3,240.9 -68,191.4 229.7,308.7"/><polygon points="238.8,290 -38.4,130 -9.8,86.4 247.5,276.7"/><polygon points="261,261 34.7,34.7 73.6,0 272.8,250.4"/><polygon points="290,238.8 130,-38.4 176.6,-61.8 304.2,231.6"/><polygon points="323.8,224.8 240.9,-84.3 292,-94.9 339.3,221.5"/><polygon points="360,220 360,-100 412.1,-97 375.8,220.9"/><polygon points="396.2,224.8 479.1,-84.3 528.6,-68 411.3,229.7"/><polygon points="430,238.8 590,-38.4 633.6,-9.8 443.3,247.5"/><polygon points="459,261 685.3,34.7 720,73.6 469.6,272.8"/><polygon points="481.2,290 758.4,130 781.8,176.6 488.4,304.2"/><polygon points="495.2,323.8 804.3,240.9 814.9,292 498.5,339.3"/></g></svg>'
    },
    {
      id: 'vec_hazard', name: 'Caution Stripe Bar', cat: 'Overlays', w: 720, h: 140,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 140"><defs><pattern id="hz" width="48" height="48" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="24" height="48" fill="#FFD60A"/><rect x="24" width="24" height="48" fill="#111111"/></pattern></defs><rect width="720" height="140" fill="url(#hz)"/><rect width="720" height="140" fill="none" stroke="#111" stroke-width="8"/></svg>'
    },
    {
      id: 'vec_dot_grid', name: 'Micro Dot Matrix', cat: 'Overlays', w: 720, h: 405,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 405"><defs><pattern id="dg" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="3" fill="#B4FF39" opacity=".65"/></pattern></defs><rect width="720" height="405" fill="url(#dg)"/></svg>'
    },
    {
      id: 'vec_lens_ring', name: 'Anamorphic Flare Ring', cat: 'Overlays', w: 640, h: 640, blend: 'screen',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><defs><radialGradient id="fg"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="76%" stop-color="#39D0FF" stop-opacity=".45"/><stop offset="86%" stop-color="#B4FF39" stop-opacity=".65"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient></defs><circle cx="320" cy="320" r="300" fill="url(#fg)"/></svg>'
    },
    {
      id: 'vec_grid_blueprint', name: 'Perspective Wire Grid', cat: 'Overlays', w: 720, h: 405, blend: 'screen',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 405"><defs><pattern id="wg" width="45" height="45" patternUnits="userSpaceOnUse"><path d="M45 0H0v45" fill="none" stroke="#B4FF39" stroke-width="1.5" opacity=".45"/></pattern></defs><rect width="720" height="405" fill="url(#wg)"/><path d="M0 202.5h720M360 0v405" stroke="#B4FF39" stroke-width="2" opacity=".75"/></svg>'
    },
    {
      id: 'vec_scanlines_svg', name: 'Vector CRT Scanlines', cat: 'Overlays', w: 720, h: 405, blend: 'multiply',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 405"><defs><pattern id="sl" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="4" fill="#000" opacity=".42"/></pattern></defs><rect width="720" height="405" fill="url(#sl)"/></svg>'
    }
  ];

  window.LC_ASSETS = {
    VECTORS: raw.map((item) => ({
      id: item.id,
      name: item.name,
      cat: item.cat,
      blend: item.blend || 'source-over',
      w: item.w,
      h: item.h,
      url: svgUrl(item.svg)
    }))
  };
})();
