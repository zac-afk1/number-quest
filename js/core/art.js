/* Number Quest - all art is drawn in code as inline SVG. No image files. */
(function () {
  'use strict';
  const NQ = (window.NQ = window.NQ || {});
  const art = (NQ.art = {});

  function ico(body, cls, viewBox) {
    return '<svg class="ico ' + (cls || '') + '" viewBox="' + (viewBox || '0 0 24 24') + '" aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  /* ---------- UI icons (24 x 24) ---------- */
  const ICONS = {
    star: '<path d="M12 2.4l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.2l-5.8 3.1 1.1-6.5L2.6 9.2l6.5-.9L12 2.4z" fill="currentColor"/>',
    coin: '<circle cx="12" cy="12" r="9.5" fill="#FFC83D" stroke="#D8911A" stroke-width="1.6"/><circle cx="12" cy="12" r="6.6" fill="#FFE07A"/><path d="M12 7.6l1.35 2.75 3.05.44-2.2 2.14.52 3.02L12 14.52l-2.72 1.43.52-3.02-2.2-2.14 3.05-.44L12 7.6z" fill="#D8911A"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="3" fill="currentColor"/><path d="M8.2 10.5V8a3.8 3.8 0 017.6 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="15.4" r="1.5" fill="#fff" opacity=".85"/>',
    check: '<path d="M4.5 12.6l5 5L19.8 6.8" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    close: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    'chevron-left': '<path d="M14.8 4.8L7.6 12l7.2 7.2" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    'arrow-right': '<path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
    play: '<path d="M8 5.2v13.6c0 .8.9 1.3 1.6.9l10.2-6.8c.6-.4.6-1.3 0-1.7L9.6 4.3C8.9 3.9 8 4.4 8 5.2z" fill="currentColor"/>',
    'speaker-on': '<path d="M4 9.5v5h3.4l4.6 3.8V5.7L7.4 9.5H4z" fill="currentColor"/><path d="M15 8.6a5 5 0 010 6.8M17.8 6a8.6 8.6 0 010 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    'speaker-off': '<path d="M4 9.5v5h3.4l4.6 3.8V5.7L7.4 9.5H4z" fill="currentColor"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
    map: '<path d="M3.5 6.3l5-2.2 7 2.6 5-2.2v13.2l-5 2.2-7-2.6-5 2.2V6.3z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M8.5 4.5v12.8M15.5 7v12.6" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    treasure: '<rect x="3.5" y="9" width="17" height="11" rx="2.6" fill="currentColor"/><rect x="2.5" y="6.2" width="19" height="4.6" rx="2" fill="currentColor"/><path d="M12 6.2v13.8" stroke="#fff" stroke-width="2" opacity=".9"/><path d="M12 6.2c-2.6-3.4-5.8-1.6-3.3.8M12 6.2c2.6-3.4 5.8-1.6 3.3.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    grownup: '<circle cx="8.6" cy="8.2" r="3.3" fill="currentColor"/><circle cx="16.6" cy="9.2" r="2.7" fill="currentColor" opacity=".75"/><path d="M2.4 19.2c.2-3.6 2.7-5.6 6.2-5.6s6 2 6.2 5.6H2.4z" fill="currentColor"/><path d="M14.5 18.7c.2-2.5 1.7-4 4-4 2 0 3.2 1.3 3.4 4h-7.4z" fill="currentColor" opacity=".75"/>',
    bulb: '<path d="M12 2.6a6.6 6.6 0 00-3.8 12c.6.5 1 1.2 1 2h5.6c0-.8.4-1.5 1-2A6.6 6.6 0 0012 2.6z" fill="currentColor"/><rect x="9.2" y="17.7" width="5.6" height="2" rx="1" fill="currentColor"/><rect x="10.2" y="20.4" width="3.6" height="1.6" rx=".8" fill="currentColor"/>',
    refresh: '<path d="M19.2 8.6A8.2 8.2 0 105.1 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M19.8 4.2v5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    sparkle: '<path d="M12 2.2l1.9 5.4 5.4 1.9-5.4 1.9L12 16.8l-1.9-5.4-5.4-1.9 5.4-1.9L12 2.2z" fill="currentColor"/><path d="M18.8 14.5l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9.9-2.4z" fill="currentColor" opacity=".75"/>',
    crown: '<path d="M3.2 8.2l4.6 3.6L12 4.4l4.2 7.4 4.6-3.6-1.7 10.2H4.9L3.2 8.2z" fill="currentColor"/><circle cx="12" cy="14.8" r="1.5" fill="#fff" opacity=".85"/>',
    trophy: '<path d="M7 4h10v5.4a5 5 0 01-10 0V4z" fill="currentColor"/><path d="M7 6H3.6v1.4c0 2.2 1.4 3.6 3.6 3.8M17 6h3.4v1.4c0 2.2-1.4 3.6-3.6 3.8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="10.4" y="13.6" width="3.2" height="4" fill="currentColor"/><rect x="7" y="17.4" width="10" height="2.8" rx="1.4" fill="currentColor"/>',
    footprints: '<ellipse cx="7.6" cy="15.6" rx="3" ry="4.4" fill="currentColor" transform="rotate(-18 7.6 15.6)"/><circle cx="5" cy="9.4" r="1.25" fill="currentColor"/><circle cx="8" cy="8.4" r="1.25" fill="currentColor"/><circle cx="10.8" cy="9.2" r="1.2" fill="currentColor"/><ellipse cx="16.6" cy="8.2" rx="3" ry="4.4" fill="currentColor" transform="rotate(18 16.6 8.2)" opacity=".78"/><circle cx="14.4" cy="14.4" r="1.2" fill="currentColor" opacity=".78"/><circle cx="17.4" cy="15" r="1.25" fill="currentColor" opacity=".78"/><circle cx="20" cy="14.4" r="1.2" fill="currentColor" opacity=".78"/>',
    flame: '<path d="M12.6 2.4c.7 3.4 5.4 5.3 5.4 10.4a6 6 0 01-12 0c0-2.2 1.2-3.8 2.5-5 .2 1.7.9 2.6 1.9 3.2.5-3.1 1.1-5.8 2.2-8.6z" fill="currentColor"/><path d="M12 12.4c1.5 1.3 2.4 2.3 2.4 3.8a2.4 2.4 0 01-4.8 0c0-1.5.9-2.5 2.4-3.8z" fill="#fff" opacity=".55"/>',
    compass: '<circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.8 8.2l-2.1 5.5-5.5 2.1 2.1-5.5 5.5-2.1z" fill="currentColor"/>',
    medal: '<path d="M7.4 2.6h3.1L12 7.4 9.4 9.8 5.8 4.6l1.6-2zM16.6 2.6h-3.1L12 7.4l2.6 2.4 3.6-5.2-1.6-2z" fill="currentColor" opacity=".7"/><circle cx="12" cy="15.2" r="6.2" fill="currentColor"/><path d="M12 11.8l1.1 2.2 2.5.4-1.8 1.7.4 2.5-2.2-1.2-2.2 1.2.4-2.5-1.8-1.7 2.5-.4 1.1-2.2z" fill="#fff" opacity=".6"/>',
    coins: '<circle cx="8.4" cy="9" r="6" fill="#FFD352" stroke="#D8911A" stroke-width="1.5"/><path d="M8.4 5.8v6.4M6 8h4.8" stroke="#C17D10" stroke-width="1.6" stroke-linecap="round"/><circle cx="15.2" cy="14.2" r="6" fill="#FFC83D" stroke="#D8911A" stroke-width="1.5"/><path d="M15.2 11v6.4M12.8 13.2h4.8" stroke="#C17D10" stroke-width="1.6" stroke-linecap="round"/>',
    book: '<path d="M4 5.2c2.8-.6 5.4-.2 8 1.4 2.6-1.6 5.2-2 8-1.4v13.2c-2.8-.6-5.4-.2-8 1.4-2.6-1.6-5.2-2-8-1.4V5.2z" fill="currentColor"/><path d="M12 6.6v13.2" stroke="#fff" stroke-width="1.8" opacity=".8"/>',
    heart: '<path d="M12 20.6S3.8 15.7 3.8 9.5a4.7 4.7 0 018.2-3.1 4.7 4.7 0 018.2 3.1c0 6.2-8.2 11.1-8.2 11.1z" fill="currentColor"/>',
    flag: '<path d="M6 21V3.4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M7.4 4.2c3.6-1.8 5.8 1.8 11.2.2v8.8c-5.4 1.6-7.6-2-11.2-.2V4.2z" fill="currentColor"/>',
    cloud: '<path d="M7.2 18.6h9.4a4 4 0 00.5-8 5.6 5.6 0 00-10.7 1.6 3.4 3.4 0 00.8 6.4z" fill="currentColor"/>',
    bridge: '<path d="M2.5 17.5h19M4.5 17.5V9.2M19.5 17.5V9.2M4.5 11.2c4-4.4 11-4.4 15 0M8 17.5v-3.6M12 17.5v-4.4M16 17.5v-3.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    tower: '<path d="M6.5 21V8.2l2-1.6V3.2h2.4v2.2h2.2V3.2h2.4v3.4l2 1.6V21h-11z" fill="currentColor"/><rect x="10" y="12" width="4" height="3" rx="1" fill="#fff" opacity=".8"/><rect x="10.4" y="16.6" width="3.2" height="4.4" rx="1.2" fill="#fff" opacity=".8"/>',
    apple: '<path d="M12 8.2c-1.3-1-3-1.2-4.4-.4C5.2 9 4.4 12 5.6 15.2c1 2.7 3.1 5.4 5 5.4.7 0 1-.5 1.4-.5s.7.5 1.4.5c1.9 0 4-2.7 5-5.4 1.2-3.2.4-6.2-2-7.4-1.4-.8-3.1-.6-4.4.4z" fill="currentColor"/><path d="M12 8.2c0-2.4 1.2-4.2 3.6-4.8-.1 2.5-1.2 4.1-3.6 4.8z" fill="#4CAF6A"/><path d="M12 8.2c-.3-1.7-.9-3-2.2-4" fill="none" stroke="#7A4B2A" stroke-width="1.8" stroke-linecap="round"/>',
    bubble: '<circle cx="12" cy="12" r="8.4" fill="currentColor" opacity=".9"/><circle cx="9.2" cy="9.2" r="2.1" fill="#fff" opacity=".7"/><circle cx="15.2" cy="15.2" r="1.1" fill="#fff" opacity=".55"/><circle cx="15.8" cy="8.6" r=".75" fill="#fff" opacity=".6"/>',
    firefly: '<circle cx="12" cy="12" r="7.6" fill="currentColor" opacity=".24"/><ellipse cx="12" cy="13" rx="3.4" ry="4.4" fill="currentColor"/><circle cx="12" cy="8.2" r="2.2" fill="#5B4A2B"/><path d="M9.4 10.4c-3.4-3.4-5-1.3-2 1.6M14.6 10.4c3.4-3.4 5-1.3 2 1.6" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" opacity=".85"/>',
    leaf: '<path d="M20 4C10.5 4.2 5 8.2 5 14.2c0 2.4 1.4 4.4 3.6 5 5.6 1.3 10.8-4.4 11.4-15.2z" fill="currentColor"/><path d="M5.8 19.4C8.4 13 12.2 9.2 16.6 7" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" opacity=".65"/>',
    house: '<path d="M3.4 11.6L12 4l8.6 7.6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.8 10.2V20h12.4v-9.8" fill="currentColor"/><rect x="10.2" y="14" width="3.6" height="6" rx="1.2" fill="#fff" opacity=".85"/>',
    mountain: '<path d="M2 19.4l6-10.2 3.2 4.8L14 8.6l7.4 10.8H2z" fill="currentColor"/><path d="M8 9.2l1.8 3.2 1.8-1.2" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>',
    bulbSmall: '<path d="M12 3a6 6 0 00-3.4 10.9c.5.4.9 1.1.9 1.8h5c0-.7.4-1.4.9-1.8A6 6 0 0012 3z" fill="currentColor"/><rect x="9.6" y="17.4" width="4.8" height="2" rx="1" fill="currentColor"/>'
  };

  art.icon = function (name, cls) {
    return ico(ICONS[name] || ICONS.star, cls);
  };

  art.hasIcon = function (name) { return !!ICONS[name]; };

  /* ---------- Counting objects (48 x 48) ---------- */
  art.object = function (kind) {
    if (kind === 'bubble') {
      return '<svg class="obj-svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="19" fill="#8AD8FF" stroke="#42B6EF" stroke-width="2.6"/><circle cx="24" cy="24" r="14" fill="#C4EEFF" opacity=".75"/><ellipse cx="17" cy="16.5" rx="5.2" ry="3.4" fill="#fff" opacity=".9" transform="rotate(-32 17 16.5)"/><circle cx="32" cy="31" r="2.6" fill="#fff" opacity=".7"/></svg>';
    }
    if (kind === 'leaf') {
      return '<svg class="obj-svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M40 8C21 8.5 10 16.5 10 28.5c0 4.8 2.8 8.8 7.2 10 11.2 2.6 21.6-8.8 22.8-30.5z" fill="#4DBB77"/><path d="M11.6 38.8C16.8 26 24.4 18.4 33.2 14" fill="none" stroke="#D8F6D9" stroke-width="2.6" stroke-linecap="round" opacity=".85"/></svg>';
    }
    if (kind === 'firefly') {
      return '<svg class="obj-svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="25" r="18" fill="#FFE27A" opacity=".35"/><circle cx="24" cy="25" r="13" fill="#FFE27A" opacity=".45"/><ellipse cx="24" cy="26" rx="6.4" ry="8.4" fill="#FFD23F"/><circle cx="24" cy="16.6" r="4.4" fill="#4A3D2A"/><path d="M19 20.4C12.6 13.8 9.4 18 15.2 24M29 20.4C35.4 13.8 38.6 18 32.8 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/></svg>';
    }
    /* apple (default) */
    return '<svg class="obj-svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M24 15.6c-2.4-2-6-2.2-8.8-.8C10.6 17.2 9 23 11.4 29c2 5.4 6 10.6 9.8 10.6 1.3 0 1.6-1 2.8-1s1.5 1 2.8 1c3.8 0 7.8-5.2 9.8-10.6 2.4-6 .8-11.8-3.8-14.2-2.8-1.4-6.4-1.2-8.8.8z" fill="#F05B45"/><path d="M20 17.6c-2.2-.8-4.6-.6-6.6.6" fill="none" stroke="#FFB3A2" stroke-width="2.6" stroke-linecap="round" opacity=".8"/><path d="M24 15.6c.2-4.2 2.4-7.4 7-8.4-.2 4.4-2.4 7.2-7 8.4z" fill="#54B36B"/><path d="M24 15.6c-.4-2.8-1.4-5-3.6-6.6" fill="none" stroke="#7A4B2A" stroke-width="3" stroke-linecap="round"/></svg>';
  };

  /* ---------- Pip the Fox (viewBox 220 x 230) ---------- */
  art.pip = function (look, cls) {
    const l = look || 'explorer';
    const scarf = '<path d="M72 111c23 16 53 16 76 0l6 17c-28 18-61 18-88 0l6-17z" fill="#22B8A6"/><path d="M136 130l15 27-21-7-3-20 9 0z" fill="#179B8B"/><circle cx="148" cy="155" r="4.2" fill="#FFE27A"/>';
    let hat = '';
    if (l === 'sunhat') {
      hat = '<ellipse cx="110" cy="45" rx="76" ry="17" fill="#F4C95D"/><ellipse cx="110" cy="42" rx="76" ry="15" fill="#FFDD7C"/><path d="M73 43c2-20 15-31 37-31s35 11 37 31c-22 8-52 8-74 0z" fill="#FFE08A"/><path d="M75 37c22 8 48 8 70 0l1 9c-23 8-49 8-72 0l1-9z" fill="#F26B5B"/><path d="M138 43c12 3 22 2 31-2-6 10-19 12-31 2z" fill="#F26B5B"/>';
    } else if (l === 'wizard') {
      hat = '<ellipse cx="110" cy="47" rx="66" ry="13" fill="#5A3FBF"/><path d="M66 47C82 33 99 17 113 2c10 17 23 31 41 45-25 8-63 8-88 0z" fill="#7C5CE6"/><path d="M69 43c24 8 58 8 82 0l2 8c-27 8-59 8-86 0l2-8z" fill="#FFD34E"/><path d="M108 20l2.4 5 5.5.7-4 3.8 1 5.4-4.9-2.7-4.9 2.7 1-5.4-4-3.8 5.5-.7 2.4-5z" fill="#FFE27A"/><circle cx="113" cy="2" r="5" fill="#FFD34E"/>';
    } else if (l === 'star') {
      hat = '<path d="M70 46L77 15l21 17L110 6l12 26 21-17 7 31c-25 8-55 8-80 0z" fill="#FFD34E" stroke="#E0A51C" stroke-width="3" stroke-linejoin="round"/><circle cx="110" cy="35" r="4.6" fill="#F26B5B"/><circle cx="87" cy="38" r="3.4" fill="#5BC8F5"/><circle cx="133" cy="38" r="3.4" fill="#7C5CE6"/><path d="M80 15l-3-8 8 4zM140 24l8-4-3 8z" fill="#FFE27A"/>';
    }
    return '<svg class="pip-svg ' + (cls || '') + '" viewBox="0 0 220 230" role="img" aria-label="Pip the Fox" xmlns="http://www.w3.org/2000/svg">' +
      '<ellipse cx="110" cy="217" rx="64" ry="9" fill="#23304A" opacity=".13"/>' +
      '<path d="M150 178c42 2 58-30 40-62-7 24-19 31-42 31v31z" fill="#F58B3F"/>' +
      '<path d="M190 116c10 15 8 36-3 47-10-11-10-27-15-37 7 1 12-3 18-10z" fill="#FFF4E3"/>' +
      '<path d="M85 204c-18 0-29 8-28 15 1 6 16 7 34 3l14-8-20-10zM135 204c18 0 29 8 28 15-1 6-16 7-34 3l-14-8 20-10z" fill="#3D2B35"/>' +
      '<path d="M58 165c-6-46 22-62 52-62s58 16 52 62c-4 32-24 45-52 45s-48-13-52-45z" fill="#F58B3F"/>' +
      '<ellipse cx="110" cy="173" rx="34" ry="35" fill="#FFF4E3"/>' +
      scarf +
      '<path d="M64 74L50 22l45 22z" fill="#F58B3F"/><path d="M66 62L59 35l23 12z" fill="#FFD9BF"/>' +
      '<path d="M156 74l14-52-45 22z" fill="#F58B3F"/><path d="M154 62l7-27-23 12z" fill="#FFD9BF"/>' +
      '<path d="M56 90c0-36 25-52 54-52s54 16 54 52c0 33-22 49-54 49s-54-16-54-49z" fill="#F79445"/>' +
      '<path d="M70 104c5-18 20-23 40-23s35 5 40 23c4 20-15 35-40 35s-44-15-40-35z" fill="#FFF7EA"/>' +
      '<ellipse cx="89" cy="88" rx="6.4" ry="8" fill="#2B2433"/><circle cx="91.2" cy="84.6" r="2.3" fill="#fff"/>' +
      '<ellipse cx="131" cy="88" rx="6.4" ry="8" fill="#2B2433"/><circle cx="133.2" cy="84.6" r="2.3" fill="#fff"/>' +
      '<path d="M79 76c5-4 13-4 18 0M123 76c5-4 13-4 18 0" fill="none" stroke="#C8672A" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="73" cy="107" rx="8" ry="5" fill="#FF9FA8" opacity=".55"/><ellipse cx="147" cy="107" rx="8" ry="5" fill="#FF9FA8" opacity=".55"/>' +
      '<path d="M102 100c0-4 16-4 16 0 0 5-4 8-8 8s-8-3-8-8z" fill="#3A2A2A"/><ellipse cx="107.5" cy="98.6" rx="2.6" ry="1.6" fill="#fff" opacity=".55"/>' +
      '<path d="M110 109c0 8-5 12-12 11M110 109c0 8 5 12 12 11" fill="none" stroke="#3A2A2A" stroke-width="3" stroke-linecap="round"/>' +
      hat +
      '</svg>';
  };

  art.lookName = function (id) {
    return ({ explorer: 'Explorer Pip', sunhat: 'Sunny Pip', wizard: 'Wizard Pip', star: 'Star Pip' })[id] || 'Explorer Pip';
  };

  /* ---------- Player avatars (64 x 64) ---------- */
  const AVATARS = {
    sunny: { name: 'Sunny', bg: '#FFE59A', body: '#FFB52E', ear: '#FF9A2E', earType: 'rays' },
    minty: { name: 'Minty', bg: '#C9F3EA', body: '#3CC7B0', ear: '#2AA995', earType: 'cat' },
    rosy: { name: 'Rosy', bg: '#FFD9E4', body: '#FF8FB1', ear: '#F2729A', earType: 'bunny' },
    sky: { name: 'Sky', bg: '#CDEBFF', body: '#62B8F2', ear: '#479DDD', earType: 'bear' },
    sprout: { name: 'Sprout', bg: '#DDF2C4', body: '#7BC45B', ear: '#5FA843', earType: 'frog' },
    cocoa: { name: 'Cocoa', bg: '#F3DFCC', body: '#C98D5F', ear: '#A97048', earType: 'pup' }
  };
  art.avatarList = Object.keys(AVATARS).map(function (k) { return Object.assign({ id: k }, AVATARS[k]); });

  art.avatar = function (kind, cls) {
    const a = AVATARS[kind] || AVATARS.sunny;
    let ears = '';
    if (a.earType === 'cat') ears = '<path d="M16 27L19 8l16 12zM48 27L45 8 29 20z" fill="' + a.ear + '"/><path d="M20 23l2-10 8 7zM44 23l-2-10-8 7z" fill="#FFE1E8" opacity=".7"/>';
    if (a.earType === 'bunny') ears = '<ellipse cx="24" cy="13" rx="6" ry="14" fill="' + a.ear + '" transform="rotate(-8 24 13)"/><ellipse cx="40" cy="13" rx="6" ry="14" fill="' + a.ear + '" transform="rotate(8 40 13)"/><ellipse cx="24" cy="14" rx="2.7" ry="8" fill="#FFE1E8" opacity=".8" transform="rotate(-8 24 14)"/><ellipse cx="40" cy="14" rx="2.7" ry="8" fill="#FFE1E8" opacity=".8" transform="rotate(8 40 14)"/>';
    if (a.earType === 'bear') ears = '<circle cx="17" cy="19" r="9" fill="' + a.ear + '"/><circle cx="47" cy="19" r="9" fill="' + a.ear + '"/><circle cx="17" cy="19" r="4.5" fill="#FFE1D4" opacity=".75"/><circle cx="47" cy="19" r="4.5" fill="#FFE1D4" opacity=".75"/>';
    if (a.earType === 'frog') ears = '<circle cx="21" cy="18" r="8" fill="' + a.ear + '"/><circle cx="43" cy="18" r="8" fill="' + a.ear + '"/><circle cx="21" cy="18" r="4" fill="#fff"/><circle cx="43" cy="18" r="4" fill="#fff"/><circle cx="21" cy="19" r="2.2" fill="#2B2433"/><circle cx="43" cy="19" r="2.2" fill="#2B2433"/>';
    if (a.earType === 'pup') ears = '<ellipse cx="15" cy="27" rx="8" ry="15" fill="' + a.ear + '" transform="rotate(22 15 27)"/><ellipse cx="49" cy="27" rx="8" ry="15" fill="' + a.ear + '" transform="rotate(-22 49 27)"/>';
    if (a.earType === 'rays') ears = '<g fill="' + a.ear + '"><path d="M32 3l3.2 7.4L32 14l-3.2-3.6L32 3zM13 10l6.8 3.6 1.4 4.9-4.8-1.2L13 10zM51 10l-3.4 7.3-4.8 1.2 1.4-4.9L51 10zM6 27l6.5-1.8 3.8 3.2-4.2 2.4L6 27zM58 27l-6.1 3.8-4.2-2.4 3.8-3.2L58 27z"/></g>';
    return '<svg class="avatar-svg ' + (cls || '') + '" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="31" fill="' + a.bg + '"/>' + ears +
      '<circle cx="32" cy="35" r="21" fill="' + a.body + '"/>' +
      '<ellipse cx="24.5" cy="33" rx="3.2" ry="4.2" fill="#2B2433"/><circle cx="25.6" cy="31.4" r="1.25" fill="#fff"/>' +
      '<ellipse cx="39.5" cy="33" rx="3.2" ry="4.2" fill="#2B2433"/><circle cx="40.6" cy="31.4" r="1.25" fill="#fff"/>' +
      '<ellipse cx="19" cy="40.5" rx="4" ry="2.6" fill="#FF8A9B" opacity=".5"/><ellipse cx="45" cy="40.5" rx="4" ry="2.6" fill="#FF8A9B" opacity=".5"/>' +
      '<path d="M26 41.5c2.4 3.6 9.6 3.6 12 0" fill="none" stroke="#2B2433" stroke-width="2.7" stroke-linecap="round"/>' +
      '</svg>';
  };

  art.avatarName = function (id) {
    return (AVATARS[id] || AVATARS.sunny).name;
  };
})();
