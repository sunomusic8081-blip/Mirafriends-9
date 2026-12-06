export const MIRACULOUS = [
  {slug:'joaninha',name:'Joaninha',hero:'Ladybug',holder:'Marinette Dupain-Cheng',kwami:'Tikki',color:'#e93d55',soft:'#f8b4be',glow:'rgba(233,61,85,.35)'},
  {slug:'gato',name:'Gato',hero:'Cat Noir',holder:'Adrien Agreste',kwami:'Plagg',color:'#252832',soft:'#aeb5c6',glow:'rgba(130,145,170,.28)'},
  {slug:'raposa',name:'Raposa',hero:'Rena Rouge',holder:'Alya Césaire',kwami:'Trixx',color:'#ef7b2d',soft:'#f9c49e',glow:'rgba(239,123,45,.34)'},
  {slug:'tartaruga',name:'Tartaruga',hero:'Carapace',holder:'Nino Lahiffe',kwami:'Wayzz',color:'#27885c',soft:'#a5dfbf',glow:'rgba(39,136,92,.34)'},
  {slug:'abelha',name:'Abelha',hero:'Queen Bee',holder:'Chloé Bourgeois',kwami:'Pollen',color:'#d9a91e',soft:'#f4df9c',glow:'rgba(217,169,30,.34)'},
  {slug:'cavalo',name:'Cavalo',hero:'Pegasus',holder:'Max Kanté',kwami:'Kaalki',color:'#8b674c',soft:'#d8c2ac',glow:'rgba(139,103,76,.3)'},
  {slug:'serpente',name:'Serpente',hero:'Viperion',holder:'Luka Couffaine',kwami:'Sass',color:'#2877b5',soft:'#a9d0ef',glow:'rgba(40,119,181,.34)'},
  {slug:'coelho',name:'Coelho',hero:'Bunnyx',holder:'Alix Kubdel',kwami:'Fluff',color:'#8067bd',soft:'#d5c8f2',glow:'rgba(128,103,189,.36)'},
  {slug:'dragao',name:'Dragão',hero:'Ryuko',holder:'Kagami Tsurugi',kwami:'Longg',color:'#b9433f',soft:'#efb6b2',glow:'rgba(185,67,63,.34)'},
  {slug:'macaco',name:'Macaco',hero:'King Monkey',holder:'Kim',kwami:'Xuppu',color:'#bf852b',soft:'#efd09a',glow:'rgba(191,133,43,.34)'},
  {slug:'porco',name:'Porco',hero:'Pigella',holder:'Rose Lavillant',kwami:'Daizzi',color:'#d977a6',soft:'#f3c2d8',glow:'rgba(217,119,166,.35)'},
  {slug:'pavao',name:'Pavão',hero:'Mayura',holder:'Emilie / Nathalie / Gabriel',kwami:'Duusu',color:'#287d91',soft:'#a9dce3',glow:'rgba(40,125,145,.34)'},
  {slug:'borboleta',name:'Borboleta',hero:'Hawk Moth',holder:'Gabriel Agreste',kwami:'Nooroo',color:'#7655b5',soft:'#d2c0f1',glow:'rgba(118,85,181,.35)'},
  {slug:'tigre',name:'Tigre',hero:'Purple Tigress',holder:'Juleka Couffaine',kwami:'Roaar',color:'#b85736',soft:'#edb9a5',glow:'rgba(184,87,54,.34)'},
  {slug:'rato',name:'Rato',hero:'Multimouse',holder:'Mylène Haprèle',kwami:'Mullo',color:'#77758d',soft:'#cbc9dd',glow:'rgba(119,117,141,.32)'},
  {slug:'boi',name:'Boi',hero:'Minotaurox',holder:'Ivan Bruel',kwami:'Stompp',color:'#a77d35',soft:'#e6d1a3',glow:'rgba(167,125,53,.34)'},
  {slug:'cabra',name:'Cabra',hero:'Ziggy',holder:'Nathaniel Kurtzberg',kwami:'Ziggy',color:'#827b72',soft:'#d5d0c9',glow:'rgba(130,123,114,.3)'},
  {slug:'cao',name:'Cão',hero:'Rooster Bold',holder:'Sabrina Raincomprix',kwami:'Barkk',color:'#8e654a',soft:'#dfc2ad',glow:'rgba(142,101,74,.32)'},
  {slug:'galo',name:'Galo',hero:'Rooster Bold',holder:'Marc Anciel',kwami:'Orikko',color:'#a94740',soft:'#eab8b3',glow:'rgba(169,71,64,.34)'}
];

export const FUSIONS = [
  ['bug-noir','Bug Noir'],['bunny-bug','Bunny Bug'],['bunny-noir','Bunny Noir'],
  ['crisalysmonkey','Crisalys Monkey'],['dragon-bug','Dragon Bug'],['ladybee','Ladybee'],
  ['ladyfly','Ladyfly'],['multi-noir','Multi Noir'],['multibug','Multibug'],
  ['multifox','Multifox'],['pegabug','Pegabug'],['renabug','Renabug'],
  ['shadow-moth','Shadow Moth'],['shadow-noir','Shadow Noir'],['snake-bug','Snake Bug']
].map(([slug,name])=>({slug,name,assets:[1,2,3].map(i=>`asset-fusion-${slug}-${String(i).padStart(2,'0')}.jpg`)}));

export const KWAMI_FOOD = ['abelha','boi','borboleta','cabra','cao','cavalo','coelho','dragao','galo','gato','joaninha','macaco','pavao','porco','raposa','rato','serpente','tartaruga','tigre'].map(slug=>({slug,file:`asset-food-${slug}.png`}));
