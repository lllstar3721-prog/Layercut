/* LayerCut Pro Downloadable Resource Packs (Google Drive SFX + Overlays) & Built-in Elements */
(() => {
  'use strict';

  const driveDownloadUrl = (id) => `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;
  const driveThumbUrl = (id, sz = 360) => `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${sz}`;
  const svgUrl = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());

  const SFX = [
    {
      id: 'sfx_shuriken',
      name: 'Naruto Shuriken SFX Pack',
      cat: 'Anime & Action',
      fileName: 'Naruto_Shuriken_SFX.mp3',
      mime: 'audio/mpeg',
      bytes: 141435,
      driveId: '1PlxMzdO6TW1n2rzn6PZ-1KGJ3JhkCWgv'
    },
    {
      id: 'sfx_armament_haki',
      name: 'Armament Haki Activation',
      cat: 'Anime & Action',
      fileName: 'Armament_Haki_SFX.mp3',
      mime: 'audio/mpeg',
      bytes: 111732,
      driveId: '1b95leu0GD0Vme_Z8h28P4FZx2UpzXnav'
    },
    {
      id: 'sfx_hand_seals',
      name: 'Naruto Hand Seals',
      cat: 'Anime & Action',
      fileName: 'Naruto_Hand_Seals.mp3',
      mime: 'audio/mpeg',
      bytes: 40707,
      driveId: '1iZ9UzGPNf5GKTXkYGCVCTOvXvqPel7HF'
    },
    {
      id: 'sfx_teleport_dbz',
      name: 'Instant Teleport (DBZ)',
      cat: 'Anime & Action',
      fileName: 'Teleport_DBZ_SFX.mp3',
      mime: 'audio/mpeg',
      bytes: 49248,
      driveId: '1QhZdMqmgFXRrCWg48oqqx9Xa0_2znD_a'
    },
    {
      id: 'sfx_grand_hit_a',
      name: 'Grand Hit A',
      cat: 'Impacts & Hits',
      fileName: '03_Grand_Hit_A.wav',
      mime: 'audio/wav',
      bytes: 3461654,
      driveId: '13LiZtVayuC4-w0hUkgwh8nZMy_LKI0H-'
    },
    {
      id: 'sfx_grand_hit_b',
      name: 'Grand Hit B',
      cat: 'Impacts & Hits',
      fileName: '04_Grand_Hit_B.wav',
      mime: 'audio/wav',
      bytes: 3461652,
      driveId: '139ftyehxOV50D5xEWtrsk1v7xHZAeadV'
    },
    {
      id: 'sfx_epic_sword',
      name: 'Epic Sword Impact',
      cat: 'Impacts & Hits',
      fileName: 'Epic_Sword_Impact.wav',
      mime: 'audio/wav',
      bytes: 491144,
      driveId: '1hTsmUGMvP6S34YkMy9jMvwP6N24mdObm'
    },
    {
      id: 'sfx_kick_impact',
      name: 'Kick Impact',
      cat: 'Impacts & Hits',
      fileName: 'Kick_Impact.wav',
      mime: 'audio/wav',
      bytes: 557132,
      driveId: '1gGi4tfiUtQ54DkPE52s-8fCM_6u0IV2l'
    },
    {
      id: 'sfx_punch_buildup',
      name: 'Punch with Buildup',
      cat: 'Impacts & Hits',
      fileName: 'Punch_With_Buildup.wav',
      mime: 'audio/wav',
      bytes: 531532,
      driveId: '1s_GCoa_0cEjZk88Tg6qtPXSmfCc6Ygvc'
    },
    {
      id: 'sfx_sword_slice',
      name: 'Sword Slice',
      cat: 'Impacts & Hits',
      fileName: 'Sword_Slice.wav',
      mime: 'audio/wav',
      bytes: 288692,
      driveId: '1Pb4rkqCei9O5mqwLMXx5NVUOadZKY_Jy'
    },
    {
      id: 'sfx_heavy_whoosh',
      name: 'Heavy Whoosh',
      cat: 'Whooshes & Movement',
      fileName: 'Heavy_Whoosh.mp3',
      mime: 'audio/mpeg',
      bytes: 86642,
      driveId: '16hRlpwUshe-DNp2RajFQB3ZYyMN5RLRP'
    },
    {
      id: 'sfx_impact_whoosh',
      name: 'Impact Whoosh',
      cat: 'Whooshes & Movement',
      fileName: 'Impact_Whoosh.mp3',
      mime: 'audio/mpeg',
      bytes: 20813,
      driveId: '1b-LxMvERDb7bPQmMy7amJpgZab9NEa1c'
    },
    {
      id: 'sfx_speed_whoosh',
      name: 'Speed Whoosh',
      cat: 'Whooshes & Movement',
      fileName: 'Speed_Whoosh.mp3',
      mime: 'audio/mpeg',
      bytes: 30440,
      driveId: '13wugZ5J8OMF3it_14Mb4mBnWQ38JlmOX'
    }
  ].map((s) => ({
    ...s,
    kind: 'audio',
    url: driveDownloadUrl(s.driveId)
  }));

  const OVERLAYS = [
    { id: 'ov_warm_flare', name: 'Warm Lens Flare', cat: 'Light Leaks', driveId: '1Kv8M0e4QoRKQCQBgOWXXvQQ7l82eplr7', ext: 'jpg', mime: 'image/jpeg', blend: 'screen' },
    { id: 'ov_warp_rays', name: 'Neon Warp Tunnel', cat: 'Light Leaks', driveId: '14bKmn0lj8DEiQGlGOKTrdNVQrh7pSOE2', ext: 'jpg', mime: 'image/jpeg', blend: 'screen' },
    { id: 'ov_pink_sparkles', name: 'Pink Streetlight Glow', cat: 'Light Leaks', driveId: '19NZ_kdHwZV7tf5_8dCqaJ-CtFJF3bG21', ext: 'jpg', mime: 'image/jpeg', blend: 'screen' },
    { id: 'ov_neon_halo', name: 'Neon Magenta-Cyan Halo', cat: 'Light Leaks', driveId: '1VurKbisj1ovuZHvLcgK_D7trEAaEcvXL', ext: 'jpg', mime: 'image/jpeg', blend: 'screen' },
    { id: 'ov_prism_refract', name: 'Prism Edge Refraction', cat: 'Light Leaks', driveId: '1CG58_kxwLxN438kzEpjVlLwfLQTHdrHw', ext: 'jpg', mime: 'image/jpeg', blend: 'screen' },
    { id: 'ov_shock_rays_gif', name: 'Animated Shock Rays', cat: 'Flashes & Bursts', driveId: '1pF1_NNYaBwk1cJ-6-fAsHcO3tnxmUCx-', ext: 'gif', mime: 'image/gif', blend: 'screen' },
    { id: 'ov_comic_burst_red', name: 'Comic Red Starburst', cat: 'Flashes & Bursts', driveId: '1117yCZiI4PKGGLl1yi61LZ6c22g8bOCC', ext: 'jpg', mime: 'image/jpeg', blend: 'multiply' },
    { id: 'ov_gold_halftone', name: 'Gold Halftone Burst', cat: 'Flashes & Bursts', driveId: '1wDZ8RYBX3aZoh5iU7jsmqpDmiIF4N_Nw', ext: 'jpg', mime: 'image/jpeg', blend: 'multiply' },
    { id: 'ov_four_pt_glint', name: 'Four-Point Star Glint', cat: 'Sparks & HUD', driveId: '1-tE3LjkxWkwOQgzOX0sULq4dPzwznc42', ext: 'jpg', mime: 'image/jpeg', blend: 'screen' },
    { id: 'ov_tactical_hud', name: 'Red Tactical Reticle', cat: 'Sparks & HUD', driveId: '1k6xqaSxghoF09L4tOvNW2H5pcVU29iyc', ext: 'jpg', mime: 'image/jpeg', blend: 'screen' },
    { id: 'ov_sakura_rays', name: 'Sakura Petals & Rays', cat: 'Particles', driveId: '1JvrHRgLP9Ec8LtA6yInRNXpIeBZaUvKT', ext: 'jpg', mime: 'image/jpeg', blend: 'screen' },
    { id: 'ov_spiral_cards', name: 'Spiral Playing Cards', cat: 'Particles', driveId: '1A9IUb_ohwG-Uccp5QY6KRxuFIJkCMdli', ext: 'jpg', mime: 'image/jpeg', blend: 'screen' },
    { id: 'ov_cash_rain', name: 'Falling Cash Bills', cat: 'Particles', driveId: '1vi9bK2OEdQo-XKqlQg2dHL_kR1Scb3l9', ext: 'jpg', mime: 'image/jpeg', blend: 'multiply' },
    { id: 'ov_soft_mist', name: 'Soft White Mist Fade', cat: 'Smoke & Dust', driveId: '1qYi5CQ-mpWFALgy_MTM38Oav7q3HUDOa', ext: 'jpg', mime: 'image/jpeg', blend: 'screen' },
    { id: 'ov_glitch_wave', name: 'Dark Glitch Wave Grain', cat: 'Glitches', driveId: '1v5RyImppNiJoIfDHmSVvefzi0ckAb3ZF', ext: 'jpg', mime: 'image/jpeg', blend: 'screen' },
    { id: 'ov_blue_halftone', name: 'Blue Halftone Sphere', cat: 'Textures', driveId: '1NTzGxzqQ4IhiJWVENoqBXG0brzZ_9aL9', ext: 'jpg', mime: 'image/jpeg', blend: 'screen' },
    { id: 'ov_synth_grid', name: 'Purple Synthwave Grid', cat: 'Textures', driveId: '1k76LHBffwtQApXvPz0rYQQ_8XnZtkPvB', ext: 'jpg', mime: 'image/jpeg', blend: 'screen' },
    { id: 'ov_fisheye_grid', name: 'Fisheye Perspective Grid', cat: 'Textures', driveId: '1AMx9IhohmTQhuuyDx4PmCDXzK2qnV5bf', ext: 'jpg', mime: 'image/jpeg', blend: 'screen' },
    { id: 'ov_torn_paper_gs', name: 'Torn Newspaper Matte', cat: 'Textures', driveId: '1NW9qIwaiIcMaSvvBxgJVR18Y2Gf1EIWR', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over', chroma: true },
    { id: 'ov_heart_card', name: 'Social Heart Frame', cat: 'Frames & UI', driveId: '1B2R7CJwuYIa1FzDOLBRujrFEcvpmwxAZ', ext: 'jpg', mime: 'image/jpeg', blend: 'screen' },
    { id: 'ov_heart_lace', name: 'Heart Plush Lace Frame', cat: 'Frames & UI', driveId: '1hwhSI8qDc3VU65sgCeAF48KVOqCNkCQa', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over' },
    { id: 'ov_dslr_gs', name: 'DSLR Camera Frame', cat: 'Frames & UI', driveId: '1njpmzH_Zyv6AFGxjyu8eRewtiYYyofk4', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over', chroma: true },
    { id: 'ov_cursor_pixel_gs', name: 'Pixel Cursor (Green)', cat: 'Frames & UI', driveId: '1QIF3X6a469zU2szFSeYFKb3NnOZDILW5', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over', chroma: true },
    { id: 'ov_y2k_window', name: 'Y2K Window Collage', cat: 'Frames & UI', driveId: '1_7rjuEeYG6uknbf01ZmSFlETDvCI9juZ', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over' },
    { id: 'ov_search_card', name: 'Search Bar Clean Card', cat: 'Frames & UI', driveId: '1QrlSyZS1avQQ2Yc26QCYxsfSkf0-8mHI', ext: 'jpg', mime: 'image/jpeg', blend: 'multiply' },
    { id: 'ov_vinyl_player_gs', name: 'Vinyl Player Card (Green)', cat: 'Frames & UI', driveId: '1tEDXhbNqy5112Iu3u7zjjg4qX37bnneI', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over', chroma: true },
    { id: 'ov_blue_y2k_burst', name: 'Blue Starburst Y2K Frame', cat: 'Frames & UI', driveId: '1wh4PPALGJwpSz4Tu4iInDJ7_YWiJJwNN', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over' },
    { id: 'ov_social_post_gs', name: 'Social Post Frame (Green)', cat: 'Frames & UI', driveId: '1bAcPMh5lkJYkmjNkCJbdfhcEep7tdXKx', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over', chroma: true },
    { id: 'ov_new_post_tape', name: 'New Post Caution Tape', cat: 'Frames & UI', driveId: '1Cd2DwrQErwPHUdSNzECCeX53fR3tg3Aa', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over' },
    { id: 'ov_vector_cursor_gs', name: 'Vector Pointer (Green)', cat: 'Frames & UI', driveId: '1NhLT55UX3JkLNoR61SwYrLQl9hAhm2ft', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over', chroma: true },
    { id: 'ov_mini_player_gs', name: 'Music Bar Card (Green)', cat: 'Frames & UI', driveId: '1ejvluG_F0q8GK98zMo2h1C-Hb-7rsmfI', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over', chroma: true },
    { id: 'ov_polaroids_gs', name: 'Polaroid Stack (Green)', cat: 'Frames & UI', driveId: '1V4-Wyd4Rv3PfsIIjY0-9OO7Uy-hqxivM', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over', chroma: true },
    { id: 'ov_search_pill_gs', name: 'Search Pill Bar (Green)', cat: 'Frames & UI', driveId: '1DI_DYDat7TNWFgaySoavhfYPzu8-2t16', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over', chroma: true },
    { id: 'ov_speech_pill_gs', name: 'Speech Pill Box (Green)', cat: 'Frames & UI', driveId: '1cNwNalyA6f5sOIziZJXqGLu92R3-WxFS', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over', chroma: true },
    { id: 'ov_pixel_crown', name: 'Pixel Gold Crown', cat: 'Stickers', driveId: '1J1G1mQh6fsLmMV5I9c08z-GEszjElZo2', ext: 'jpg', mime: 'image/jpeg', blend: 'multiply' },
    { id: 'ov_megaphone_hand', name: 'Retro Megaphone Hand', cat: 'Stickers', driveId: '1Btp7eLoywqShNig3p88LrKs5yGyZEr2B', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over' },
    { id: 'ov_pixel_shades', name: 'Pixel Deal Sunglasses', cat: 'Stickers', driveId: '1js9jJ4RAXYllNvKDhnYHNV5FVmt_ihhM', ext: 'jpg', mime: 'image/jpeg', blend: 'multiply' },
    { id: 'ov_comic_exclaim', name: 'Comic Exclamation Marks', cat: 'Stickers', driveId: '1oKA5SEsX7UjZjT7EjEI_TKcrNoQ1wLg-', ext: 'jpg', mime: 'image/jpeg', blend: 'multiply' },
    { id: 'ov_halftone_brain', name: 'Halftone Brain Sticker', cat: 'Stickers', driveId: '1jZ-_MjhUjxQHRCitnqsPYoVTGOHYC5TR', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over' },
    { id: 'ov_question_man', name: 'Question Silhouette', cat: 'Stickers', driveId: '1z3U3eCzThE-0_oJeT8pEfrdyx8SGy8Vx', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over' },
    { id: 'ov_mystery_gs', name: 'Mystery Figure (Green)', cat: 'Stickers', driveId: '1ihrMMkbp-38LPAG5z9pooophAcwprgh2', ext: 'jpg', mime: 'image/jpeg', blend: 'source-over', chroma: true },
    { id: 'ov_paper_sunflower', name: 'Paper Cutout Sunflower', cat: 'Stickers', driveId: '1_LPiLWNEChZsMxP9ZBrvRu0A5GcWOkO4', ext: 'jpg', mime: 'image/jpeg', blend: 'multiply' },
    { id: 'ov_yellow_megaphone', name: 'Shock Megaphone Cutout', cat: 'Stickers', driveId: '1qGx_0I3B0G30SMF3qbbyvSod7BL_hXtJ', ext: 'jpg', mime: 'image/jpeg', blend: 'multiply' }
  ].map((o) => ({
    ...o,
    kind: 'image',
    fileName: `${o.id}.${o.ext}`,
    thumbUrl: driveThumbUrl(o.driveId, 360),
    url: driveDownloadUrl(o.driveId)
  }));

  const ELEMENTS = [
    {
      id: 'el_corner_brackets',
      name: 'Studio Safe Corners',
      cat: 'Frames',
      w: 720,
      h: 405,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 405"><g fill="none" stroke="#F2F2F2" stroke-width="5" stroke-linecap="round"><path d="M28 84V28h56M692 84V28h-56M28 321v56h56M692 321v56h-56"/></g><rect x="28" y="28" width="664" height="349" rx="8" fill="none" stroke="#B4FF39" stroke-width="1.5" stroke-dasharray="10 10" opacity=".65"/></svg>'
    },
    {
      id: 'el_glass_pill_callout',
      name: 'Minimal Pill Callout',
      cat: 'UI & Callouts',
      w: 520,
      h: 130,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 130"><rect x="12" y="12" width="496" height="106" rx="53" fill="#141414" stroke="#B4FF39" stroke-width="4"/><circle cx="65" cy="65" r="22" fill="#B4FF39"/><path d="M58 65l5 5 11-11" fill="none" stroke="#111" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="108" y="42" width="240" height="18" rx="9" fill="#F2F2F2"/><rect x="108" y="72" width="160" height="12" rx="6" fill="#929292"/></svg>'
    },
    {
      id: 'el_sub_button',
      name: 'Subscribe Pill Element',
      cat: 'UI & Callouts',
      w: 440,
      h: 120,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 120"><rect x="10" y="14" width="420" height="92" rx="46" fill="#FF3B30"/><circle cx="64" cy="60" r="22" fill="#FFFFFF"/><path d="M57 50l16 10-16 10z" fill="#FF3B30"/><text x="106" y="71" fill="#FFFFFF" font-family="sans-serif" font-size="34" font-weight="900" letter-spacing="2">SUBSCRIBE</text></svg>'
    },
    {
      id: 'el_progress_bar',
      name: 'Timeline Progress Pill',
      cat: 'UI & Callouts',
      w: 600,
      h: 80,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 80"><rect x="16" y="22" width="568" height="36" rx="18" fill="#181818" stroke="#333" stroke-width="3"/><rect x="20" y="26" width="356" height="28" rx="14" fill="#B4FF39"/><circle cx="376" cy="40" r="14" fill="#FFFFFF" stroke="#111" stroke-width="4"/></svg>'
    },
    {
      id: 'el_kinetic_divider',
      name: 'Kinetic Accent Rule',
      cat: 'Decorative',
      w: 640,
      h: 60,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 60"><rect x="20" y="27" width="230" height="6" rx="3" fill="#B4FF39"/><polygon points="320,10 340,30 320,50 300,30" fill="#F2F2F2"/><rect x="390" y="27" width="230" height="6" rx="3" fill="#B4FF39"/></svg>'
    },
    {
      id: 'el_halftone_corner',
      name: 'Dot Matrix Corner',
      cat: 'Decorative',
      w: 360,
      h: 360,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360"><g fill="#B4FF39"><circle cx="40" cy="40" r="12"/><circle cx="96" cy="40" r="10"/><circle cx="152" cy="40" r="8"/><circle cx="208" cy="40" r="6"/><circle cx="40" cy="96" r="10"/><circle cx="96" cy="96" r="8"/><circle cx="152" cy="96" r="6"/><circle cx="40" cy="152" r="8"/><circle cx="96" cy="152" r="6"/><circle cx="40" cy="208" r="6"/></g></svg>'
    },
    {
      id: 'el_burst_lines',
      name: 'Impact Speed Accent',
      cat: 'Decorative',
      w: 360,
      h: 360,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360"><g stroke="#B4FF39" stroke-width="14" stroke-linecap="round"><path d="M180 28v62"/><path d="M276 62l-38 48"/><path d="M326 154l-60 12"/><path d="M84 62l38 48"/><path d="M34 154l60 12"/></g></svg>'
    },
    {
      id: 'el_quote_card',
      name: 'Clean Quote Card',
      cat: 'Frames',
      w: 620,
      h: 320,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 320"><rect x="16" y="16" width="588" height="288" rx="26" fill="rgba(16,16,16,0.9)" stroke="#383838" stroke-width="4"/><path d="M58 92c0-20 14-34 34-34h10v22h-8c-8 0-12 5-12 12v4h20v36H58zm62 0c0-20 14-34 34-34h10v22h-8c-8 0-12 5-12 12v4h20v36h-44z" fill="#B4FF39"/><rect x="58" y="164" width="440" height="22" rx="9" fill="#F2F2F2"/><rect x="58" y="204" width="320" height="18" rx="9" fill="#929292"/></svg>'
    },
    {
      id: 'el_curly_arrow',
      name: 'Sketch Loop Arrow',
      cat: 'Arrows',
      w: 480,
      h: 360,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360"><path d="M56 274c48-92 140-154 204-114 48 30 6 100-44 74-42-22-14-106 86-138 42-14 86-10 120-2" fill="none" stroke="#F2F2F2" stroke-width="16" stroke-linecap="round"/><path d="M380 56l52 40-50 44" fill="none" stroke="#B4FF39" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    },
    {
      id: 'el_swipe_up',
      name: 'Swipe Up Chevrons',
      cat: 'Arrows',
      w: 280,
      h: 280,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 280"><g fill="none" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><path d="M64 196l76-66 76 66" stroke="#929292"/><path d="M64 140l76-66 76 66" stroke="#F2F2F2"/><path d="M64 84l76-66 76 66" stroke="#B4FF39"/></g></svg>'
    },
    {
      id: 'el_hud_ring',
      name: 'Precision Orbit Gauge',
      cat: 'HUD',
      w: 420,
      h: 420,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 420"><circle cx="210" cy="210" r="174" fill="none" stroke="#39D0FF" stroke-width="6" stroke-dasharray="14 12"/><circle cx="210" cy="210" r="142" fill="none" stroke="#B4FF39" stroke-width="14" stroke-dasharray="220 120"/><circle cx="210" cy="210" r="96" fill="none" stroke="#F2F2F2" stroke-width="2" opacity=".6"/><path d="M210 18v34M210 368v34M18 210h34M368 210h34" stroke="#B4FF39" stroke-width="6" stroke-linecap="round"/></svg>'
    },
    {
      id: 'el_spark_trio',
      name: 'Triple Sparkle Stamp',
      cat: 'Icons',
      w: 360,
      h: 360,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360"><path d="M148 56c10 64 36 90 100 100-64 10-90 36-100 100-10-64-36-90-100-100 64-10 90-36 100-100z" fill="#FFD60A"/><path d="M266 196c6 34 18 46 52 52-34 6-46 18-52 52-6-34-18-46-52-52 34-6 46-18 52-52z" fill="#B4FF39"/><path d="M254 58c4 22 12 30 34 34-22 4-30 12-34 34-4-22-12-30-34-34 22-4 30-12 34-34z" fill="#FFFFFF"/></svg>'
    },
    {
      id: 'el_check_pill',
      name: 'Verified Tag Badge',
      cat: 'Icons',
      w: 360,
      h: 120,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 120"><rect x="12" y="16" width="336" height="88" rx="44" fill="#141414" stroke="#38BDF8" stroke-width="5"/><circle cx="62" cy="60" r="24" fill="#38BDF8"/><path d="M51 60l8 8 15-16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><text x="104" y="70" fill="#F2F2F2" font-family="sans-serif" font-size="30" font-weight="800">VERIFIED</text></svg>'
    },
    {
      id: 'el_ribbon_tag',
      name: 'Angled Chapter Tag',
      cat: 'Frames',
      w: 440,
      h: 110,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 110"><polygon points="24,18 416,18 390,92 12,92" fill="#B4FF39"/><rect x="44" y="42" width="190" height="16" rx="8" fill="#111111"/><rect x="44" y="66" width="110" height="10" rx="5" fill="#2A3A00"/></svg>'
    }
  ].map((e) => ({
    ...e,
    kind: 'image',
    blend: e.blend || 'source-over',
    url: svgUrl(e.svg)
  }));

  /* Persistent Offline Cache Store for Downloaded Resources */
  const RES_DB = 'layercut_resources_v1';
  const RES_STORE = 'packs';
  const cacheIndex = new Map(); // id -> { id, kind, name, mime, bytes, dur, downloadedAt }
  const blobUrlCache = new Map(); // id -> objectURL
  const inFlight = new Map(); // id -> { promise, pct }
  const listeners = new Set();
  let dbReady = null;

  function notify() {
    listeners.forEach((fn) => { try { fn(); } catch {} });
  }

  function openResDb() {
    if (dbReady) return dbReady;
    dbReady = new Promise((res, rej) => {
      try {
        const req = indexedDB.open(RES_DB, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(RES_STORE)) db.createObjectStore(RES_STORE, { keyPath: 'id' });
        };
        req.onsuccess = () => res(req.result);
        req.onerror = () => rej(req.error);
      } catch (err) {
        rej(err);
      }
    });
    return dbReady;
  }

  async function initIndex() {
    try {
      const db = await openResDb();
      await new Promise((res) => {
        const tx = db.transaction(RES_STORE, 'readonly');
        const req = tx.objectStore(RES_STORE).openCursor();
        req.onsuccess = (e) => {
          const cur = e.target.result;
          if (cur) {
            const v = cur.value;
            cacheIndex.set(v.id, {
              id: v.id,
              kind: v.kind,
              name: v.name,
              mime: v.mime,
              bytes: v.bytes || (v.blob ? v.blob.size : 0),
              dur: v.dur || 0,
              downloadedAt: v.downloadedAt || 0
            });
            cur.continue();
          } else {
            res();
          }
        };
        req.onerror = () => res();
      });
      notify();
    } catch {}
  }

  async function getCachedRecord(id) {
    try {
      const db = await openResDb();
      return await new Promise((res) => {
        const tx = db.transaction(RES_STORE, 'readonly');
        const rq = tx.objectStore(RES_STORE).get(id);
        rq.onsuccess = () => res(rq.result || null);
        rq.onerror = () => res(null);
      });
    } catch {
      return null;
    }
  }

  async function putCachedRecord(rec) {
    const db = await openResDb();
    await new Promise((res, rej) => {
      const tx = db.transaction(RES_STORE, 'readwrite');
      tx.objectStore(RES_STORE).put(rec);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    cacheIndex.set(rec.id, {
      id: rec.id,
      kind: rec.kind,
      name: rec.name,
      mime: rec.mime,
      bytes: rec.bytes || (rec.blob ? rec.blob.size : 0),
      dur: rec.dur || 0,
      downloadedAt: rec.downloadedAt || Date.now()
    });
    notify();
  }

  async function removeDownload(id) {
    try {
      const db = await openResDb();
      await new Promise((res) => {
        const tx = db.transaction(RES_STORE, 'readwrite');
        tx.objectStore(RES_STORE).delete(id);
        tx.oncomplete = res;
        tx.onerror = res;
      });
    } catch {}
    const u = blobUrlCache.get(id);
    if (u) { try { URL.revokeObjectURL(u); } catch {} blobUrlCache.delete(id); }
    cacheIndex.delete(id);
    notify();
  }

  function formatBytes(bytes) {
    if (!bytes || bytes <= 0) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return Math.round(bytes / 1024) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  async function probeAudioDuration(blob) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return 0;
      const buf = await blob.arrayBuffer();
      const ac = new AC();
      const dec = await ac.decodeAudioData(buf);
      const d = dec.duration || 0;
      try { ac.close(); } catch {}
      return d;
    } catch {
      return 0;
    }
  }

  async function fetchBlobWithProgress(url, fallbackBytes, onPct) {
    const resp = await fetch(url, { mode: 'cors', redirect: 'follow' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const total = Number(resp.headers.get('content-length')) || fallbackBytes || 0;
    if (!resp.body || typeof resp.body.getReader !== 'function') {
      const b = await resp.blob();
      onPct(1);
      return { blob: b, contentType: resp.headers.get('content-type') || '' };
    }
    const reader = resp.body.getReader();
    const parts = [];
    let got = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value);
      got += value.byteLength;
      if (total > 0) onPct(Math.min(0.98, got / total));
      else onPct(0.5);
    }
    const contentType = resp.headers.get('content-type') || '';
    const blob = new Blob(parts, { type: contentType || undefined });
    onPct(1);
    return { blob, contentType };
  }

  async function ensureDownloaded(item) {
    if (!item || !item.id) throw new Error('Invalid resource');
    const existing = await getCachedRecord(item.id);
    if (existing && existing.blob) {
      cacheIndex.set(item.id, {
        id: existing.id,
        kind: existing.kind,
        name: existing.name,
        mime: existing.mime,
        bytes: existing.bytes || existing.blob.size,
        dur: existing.dur || 0,
        downloadedAt: existing.downloadedAt || 0
      });
      return existing;
    }
    if (inFlight.has(item.id)) return inFlight.get(item.id).promise;

    const state = { pct: 0.05, promise: null };
    state.promise = (async () => {
      try {
        const { blob, contentType } = await fetchBlobWithProgress(item.url, item.bytes, (p) => {
          state.pct = p;
          notify();
        });
        const mime = (blob.type && !blob.type.includes('octet-stream')) ? blob.type : (item.mime || contentType || 'application/octet-stream');
        const typedBlob = blob.type === mime ? blob : new Blob([blob], { type: mime });
        let dur = 0;
        if (item.kind === 'audio') dur = await probeAudioDuration(typedBlob);
        const rec = {
          id: item.id,
          kind: item.kind,
          name: item.name,
          mime,
          bytes: typedBlob.size,
          dur,
          downloadedAt: Date.now(),
          blob: typedBlob
        };
        await putCachedRecord(rec);
        return rec;
      } finally {
        inFlight.delete(item.id);
        notify();
      }
    })();

    inFlight.set(item.id, state);
    notify();
    return state.promise;
  }

  async function getPlaybackUrl(item) {
    if (blobUrlCache.has(item.id)) return blobUrlCache.get(item.id);
    const rec = await getCachedRecord(item.id);
    if (rec && rec.blob) {
      const u = URL.createObjectURL(rec.blob);
      blobUrlCache.set(item.id, u);
      return u;
    }
    return item.url;
  }

  function getStatus(id) {
    if (inFlight.has(id)) return { state: 'downloading', pct: inFlight.get(id).pct, meta: null };
    if (cacheIndex.has(id)) return { state: 'offline', pct: 1, meta: cacheIndex.get(id) };
    return { state: 'available', pct: 0, meta: null };
  }

  function inUseSet(proj) {
    const out = new Set();
    if (!proj || !Array.isArray(proj.layers)) return out;
    proj.layers.forEach((L) => {
      if (L.resId) out.add(L.resId);
      if (L.assetId) out.add(L.assetId);
    });
    return out;
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  initIndex();

  window.LC_RES = {
    SFX,
    OVERLAYS,
    ELEMENTS,
    getStatus,
    ensureDownloaded,
    getCachedRecord,
    removeDownload,
    getPlaybackUrl,
    inUseSet,
    formatBytes,
    subscribe,
    initIndex
  };
})();
