const paths = {
  hill: '<path d="M2 19 9.4 7l4.3 6.6L17 9l5 10H2Zm4.4-7 2.4 1.4 1.9-1.7 1.7.9"/><circle cx="16.5" cy="5" r="2.1"/>',
  house: '<path d="M1.8 11 12 2.8 22.2 11M4.7 9v11.7h14.6V9m-3.5-3.4V3h3.3v5.1M9 20.7v-7.2h6v7.2"/>',
  gazebo:
    '<path d="m2 9 3.5-1.5L12 2.8l6.5 4.7L22 9l-.9 1.4H3L2 9Zm3 1.6v9.5m14-9.5v9.5M2.5 21h19M5 16h4v5m10-5h-4v5M5 14l3.5-3.5M19 14l-3.5-3.5"/>',
  bridge:
    '<path d="M1.7 14.7Q12 5.4 22.3 14.7M2 10.2Q12 1.5 22 10.2M4 6.8v8.4m16-8.4v8.4M8 6.4v4.2m8-4.2v4.2M2 19q2.5-2.7 5 0t5 0 5 0 5 0"/>',
  plant: '<path d="M12 21v-7C12 7 17 5 22 5c0 6-4 9-10 9ZM12 17c0-6-3.5-9-10-9 0 6 3 9 10 9ZM6.5 21h11"/>',
  sun: '<circle cx="12" cy="12" r="4.25"/><path d="M12 1.5v2.3m0 16.4v2.3M1.5 12h2.3m16.4 0h2.3M4.6 4.6l1.6 1.6m11.6 11.6 1.6 1.6m0-14.8-1.6 1.6M6.2 17.8l-1.6 1.6"/>',
  dawn: '<path d="M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 3v4m-2-2 2-2 2 2M3 8l2 2m14 0 2-2M1 13h2m18 0h2"/>',
  evening:
    '<path d="M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 2v5m-2-2 2 2 2-2M3 8l2 2m14 0 2-2M1 13h2m18 0h2"/>',
  moon: '<path d="M20.9 15A9.4 9.4 0 0 1 9 3a9.5 9.5 0 1 0 11.9 12ZM17 2l1.2 3.8L22 7l-3.8 1.2L17 12l-1.2-3.8L12 7l3.8-1.2Z"/>',
  arrow: '<path d="m5 9 7 7 7-7"/>',
  mute: '<path d="M11.5 4 6 8.5H2.4v7H6l5.5 4.5zM16 9.5l5.4 5.4m0-5.4L16 15"/>',
  audio: '<path d="M11.5 4 6 8.5H2.4v7H6l5.5 4.5zM15.4 8.6a5 5 0 0 1 0 6.8M18.4 5a9.4 9.4 0 0 1 0 14"/>',
  full: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5"/>',
  exit: '<path d="M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5"/>',
  lantern:
    '<path d="M6 10V8a6 6 0 1 1 12 0v2M9 7h6l2 3H7Zm-.5 3C6 14 7 16.3 9 18h6c2-1.7 3-4 .5-8m-7 8L6 21h12l-2.5-3z"/><path d="M12.3 12.3c0 1.4-1.8 1.8-1.8 3A1.53 1.53 0 0 0 12 17c1.7 0 2.4-2.2.3-4.7Z" fill="currentColor" stroke-width=".6"/>',
  homeGlow: '<path d="m2 11 10-8.4L22 11M5 9v11.6h14V9m-3.1-3.2V3h3v5m-10 4.3h6.2v5H8.9zm3.1.1v4.8m-3-2.4h6"/>',
  orbit:
    '<path d="M4 8C7 5 17 5 20 8c3.2 3.1 2.5 7.8-3.5 9.4C10.4 19 2 17.2 2 12m15 2 .3 3.4 3.5 1.7"/><path d="M10 9.2v5.6l4.8-2.8Z" fill="currentColor" stroke-width=".9"/>',
  stop: '<path d="M9 6v12m6-12v12" stroke-width="3"/>',
  reset: '<path d="M3 10a9 9 0 1 1 1.92 8M3 4v6h6"/>',
  eye: '<path d="M2 12S5.5 5 12 5s10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff:
    '<path d="m3 3 18 18M9.6 5.3a9 9 0 0 1 2.4-.3c6.5 0 10 7 10 7a21 21 0 0 1-2.8 3.7m-2.9 2.1a9 9 0 0 1-4.3 1.2C5.5 19 2 12 2 12a22 22 0 0 1 4.1-5.2m3.7 3a3.1 3.1 0 1 0 4.4 4.4"/>',
  mouse:
    '<rect x="5" y="1.7" width="14" height="20.6" rx="7"/><path d="M5 10h14m-7 0V2"/><path d="M5.7 9.4h5.8v-7a6.4 6.4 0 0 0-5.8 7Z" fill="currentColor"/>',
  pan: '<rect x="5" y="1.7" width="14" height="20.6" rx="7"/><path d="M5 10h14m-7 0V2"/><path d="M18.3 9.4h-5.8v-7a6.4 6.4 0 0 1 5.8 7Z" fill="currentColor"/>',
  scroll: '<rect x="5" y="1.7" width="14" height="20.6" rx="7"/><path d="M12 6v5" stroke-width="2.6"/>',
}
export type Icon = keyof typeof paths
export function icon(name: Icon) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
    paths[name] +
    '</svg>'
  )
}
