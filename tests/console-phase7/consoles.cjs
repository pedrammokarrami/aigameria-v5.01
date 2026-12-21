'use strict';

// Phase 7 validates the consoles that Phase 6 completed, plus the C64 benchmark
// and the archive-only Browser (HTML5) console where Chrome Dino lives. This
// table only says how to reach each console in Console TV and which strings its
// honest home must carry; every observed result is written from the browser run.

module.exports = {
  genesis: {
    id: 'genesis',
    name: 'Sega Genesis',
    maker: 'Sega',
    makerId: 'sega',
    selector: '.env-genesis',
    expectedTexts: ['GENESIS', '16-BIT', 'NO CARTRIDGE IN SLOT 1'],
  },
  amiga: {
    id: 'amiga',
    name: 'Commodore Amiga',
    maker: 'Commodore',
    makerId: 'commodore',
    selector: '.env-amiga',
    expectedTexts: ['WORKBENCH', 'AMIGA', 'DF0: NO DISK'],
  },
  sega32x: {
    id: 'sega32x',
    name: 'Sega 32X',
    maker: 'Sega',
    makerId: 'sega',
    selector: '.env-sega32x',
    expectedTexts: ['32X', 'SEGA', 'NO 32X CARTRIDGE'],
  },
  msx: {
    id: 'msx',
    name: 'MSX',
    maker: 'ASCII / Microsoft',
    makerId: 'ascii',
    selector: '.env-msx',
    expectedTexts: ['MSX BASIC', 'READY.', 'SLOT 1'],
  },
  pcengine: {
    id: 'pcengine',
    name: 'NEC PC Engine',
    maker: 'NEC',
    makerId: 'nec',
    selector: '.env-pcengine',
    expectedTexts: ['PC ENGINE', 'HUCARD', 'NO HUCARD INSERTED'],
  },
  switch: {
    id: 'switch',
    name: 'Nintendo Switch',
    maker: 'Nintendo',
    makerId: 'nintendo',
    selector: '.env-switch',
    expectedTexts: ['NINTENDO SWITCH', 'NO GAMES ON THIS CONSOLE YET', 'HOME'],
  },
  steam: {
    id: 'steam',
    name: 'Steam Desktop',
    maker: 'Valve',
    makerId: 'valve',
    selector: '.env-steam',
    expectedTexts: ['STEAM', 'LIBRARY', 'GAMES IN THE ARCHIVE'],
  },
  gbc: {
    id: 'gbc',
    name: 'Game Boy Color',
    maker: 'Nintendo',
    makerId: 'nintendo',
    selector: '.env-gbc',
    expectedTexts: ['GAME BOY COLOR', 'NO GAME PAK', '1998'],
  },
  megadrive: {
    id: 'megadrive',
    name: 'Mega Drive',
    maker: 'Sega',
    makerId: 'sega',
    selector: '.env-megadrive',
    expectedTexts: ['MEGA DRIVE', '16-BIT', 'NO CARTRIDGE IN SLOT 1'],
  },
  c64: {
    id: 'c64',
    name: 'Commodore 64',
    maker: 'Commodore',
    makerId: 'commodore',
    selector: '.env-c64',
    expectedTexts: ['COMMODORE 64', 'READY.', '0 FILES ON THIS DISK'],
  },
  'browser-html5': {
    id: 'browser-html5',
    name: 'Browser (HTML5) Native',
    maker: 'Archive',
    makerId: 'archive',
    selector: '.tv-grid-games',
    expectedTexts: ['Chrome Dino'],
    archiveOnly: true,
    extra: true,
  },
};
