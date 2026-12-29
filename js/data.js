// The Edit: an invented menswear collection. Every style and every number here is made up.
// sold = units sold in [Europe, Americas, Asia/Pacific]. All prices and costs in euros.
// twin = the closest style in the range, sw = share of customers who would buy the twin instead.
// holds = styles this piece completes an outfit with, loss = share of their sales that goes if it is cut.
export const GROUPS = ['Jackets', 'Trousers', 'Shirts', 'Knitwear', 'Polos', 'Coats'];
export const REGIONS = ['Europe', 'Americas', 'Asia/Pacific'];

export const STYLES = [
  { id:'J1', g:0, n:'Navy single-breasted jacket', art:'blazer', c:'#232c42', p:'twill', price:499, cost:140, made:5200, sold:[2100,1300,900] },
  { id:'J2', g:0, n:'Charcoal single-breasted jacket', art:'blazer', c:'#4a4b50', p:'twill', price:499, cost:142, made:4600, sold:[1800,1100,700] },
  { id:'J3', g:0, n:'Midnight single-breasted jacket', art:'blazer', c:'#181d2e', p:'twill', price:499, cost:141, made:2600, sold:[820,430,310], twin:'J1', sw:.70 },
  { id:'J4', g:0, n:'Grey pinstripe double-breasted jacket', art:'db', c:'#5c5e66', p:'pin', price:579, cost:172, made:1900, sold:[620,420,260] },
  { id:'J5', g:0, n:'Navy pinstripe jacket', art:'blazer', c:'#20283d', p:'pin', price:529, cost:156, made:2100, sold:[560,330,190], twin:'J1', sw:.55 },
  { id:'J6', g:0, n:'Tan wool blazer', art:'blazer', c:'#b08a5e', p:'twill', price:549, cost:165, made:1500, sold:[420,380,240] },
  { id:'J7', g:0, n:'Grey check blazer', art:'blazer', c:'#7c7d82', p:'check', price:529, cost:163, made:1700, sold:[390,210,150], twin:'J2', sw:.45 },
  { id:'J8', g:0, n:'Soft jersey blazer in navy', art:'blazer', c:'#2f3d5c', p:'plain', price:399, cost:112, made:2800, sold:[1100,640,520] },

  { id:'T1', g:1, n:'Charcoal flat-front trousers', art:'trousers', c:'#48494e', p:'twill', price:199, cost:52, made:5600, sold:[2300,1300,1000] },
  { id:'T2', g:1, n:'Navy flat-front trousers', art:'trousers', c:'#242e44', p:'twill', price:199, cost:52, made:5000, sold:[2100,1250,850] },
  { id:'T3', g:1, n:'Midnight flat-front trousers', art:'trousers', c:'#191f30', p:'twill', price:199, cost:52, made:2000, sold:[560,300,220], twin:'T2', sw:.75 },
  { id:'T4', g:1, n:'Mid-grey flannel trousers', art:'trousers', c:'#8a8c92', p:'herring', price:219, cost:61, made:1500, sold:[480,230,180], holds:['J1','J2','J4','J6','J7','J8'], loss:.05 },
  { id:'T5', g:1, n:'Grey pinstripe trousers', art:'trousers', c:'#5d5f67', p:'pin', price:229, cost:66, made:1300, sold:[380,250,160], holds:['J4'], loss:.30 },
  { id:'T6', g:1, n:'Black pleated trousers', art:'pleat', c:'#1d1c20', p:'twill', price:219, cost:60, made:1800, sold:[300,250,720] },
  { id:'T7', g:1, n:'Beige stretch chinos', art:'trousers', c:'#c9b391', p:'plain', price:159, cost:40, made:2400, sold:[860,420,210] },

  { id:'S1', g:2, n:'White poplin shirt, slim', art:'shirt', c:'#f3f3f1', p:'plain', price:99, cost:22, made:14000, sold:[5800,3300,2600] },
  { id:'S2', g:2, n:'White poplin shirt, regular', art:'shirt', c:'#eeeeec', p:'plain', price:99, cost:22, made:7000, sold:[2900,1900,700] },
  { id:'S3', g:2, n:'Light blue poplin shirt', art:'shirt', c:'#b9d0ea', p:'plain', price:99, cost:22, made:9000, sold:[3900,2100,1400] },
  { id:'S4', g:2, n:'White twill shirt', art:'shirt', c:'#f1f0ec', p:'twill', price:109, cost:26, made:3200, sold:[980,520,330], twin:'S1', sw:.80 },
  { id:'S5', g:2, n:'Blue stripe shirt', art:'shirt', c:'#dfe8f4', p:'stripe', price:109, cost:25, made:3600, sold:[1150,700,380] },
  { id:'S6', g:2, n:'Pale blue Oxford shirt', art:'shirt', c:'#a9c0dc', p:'oxford', price:99, cost:23, made:3000, sold:[760,520,260], twin:'S3', sw:.65 },
  { id:'S7', g:2, n:'Black band-collar shirt', art:'band', c:'#242328', p:'plain', price:119, cost:29, made:1700, sold:[210,130,880] },

  { id:'K1', g:3, n:'Black merino crew neck', art:'crew', c:'#222126', p:'knit', price:149, cost:38, made:5200, sold:[2200,1200,950] },
  { id:'K2', g:3, n:'Navy merino crew neck', art:'crew', c:'#26304a', p:'knit', price:149, cost:38, made:4800, sold:[1950,1150,800] },
  { id:'K3', g:3, n:'Dark navy merino V-neck', art:'vneck', c:'#1c243a', p:'knit', price:149, cost:39, made:2200, sold:[590,340,210], twin:'K2', sw:.70 },
  { id:'K4', g:3, n:'Ecru roll-neck', art:'roll', c:'#e6dcc9', p:'knit', price:179, cost:50, made:1900, sold:[620,380,430] },
  { id:'K5', g:3, n:'Charcoal roll-neck', art:'roll', c:'#4c4c52', p:'knit', price:179, cost:49, made:2400, sold:[930,560,420] },
  { id:'K6', g:3, n:'Forest merino crew neck', art:'crew', c:'#2f4a3c', p:'knit', price:149, cost:39, made:1400, sold:[260,150,90], twin:'K1', sw:.35 },

  { id:'P1', g:4, n:'Black cotton polo', art:'polo', c:'#232227', p:'pique', price:99, cost:23, made:7800, sold:[3300,1900,1500] },
  { id:'P2', g:4, n:'White cotton polo', art:'polo', c:'#f0f0ee', p:'pique', price:99, cost:23, made:6200, sold:[2500,1600,1100] },
  { id:'P3', g:4, n:'Navy cotton polo', art:'polo', c:'#252f46', p:'pique', price:99, cost:23, made:5900, sold:[2450,1500,1000] },
  { id:'P4', g:4, n:'Midnight zip polo', art:'zip', c:'#1d253b', p:'pique', price:129, cost:32, made:1700, sold:[430,240,180], twin:'P3', sw:.60 },
  { id:'P5', g:4, n:'Grey polo with tipped collar', art:'tipped', c:'#9a9ca2', p:'pique', price:109, cost:26, made:1500, sold:[330,220,120], twin:'P1', sw:.40 },

  { id:'C1', g:5, n:'Navy wool coat', art:'coat', c:'#232c42', p:'twill', price:649, cost:205, made:2400, sold:[1050,560,370] },
  { id:'C2', g:5, n:'Black wool coat', art:'coat', c:'#1f1e23', p:'twill', price:649, cost:204, made:2600, sold:[1120,620,480] },
  { id:'C3', g:5, n:'Charcoal herringbone coat', art:'dbcoat', c:'#55565c', p:'herring', price:699, cost:228, made:1100, sold:[390,210,150] },
  { id:'C4', g:5, n:'Dark navy slim coat', art:'coat', c:'#181f31', p:'twill', price:629, cost:200, made:1000, sold:[290,150,100], twin:'C1', sw:.65 },
  { id:'C5', g:5, n:'Black technical trench', art:'trench', c:'#26262b', p:'plain', price:449, cost:128, made:2100, sold:[780,460,390] },
  { id:'C6', g:5, n:'Navy quilted gilet', art:'gilet', c:'#2b3856', p:'plain', price:249, cost:70, made:2600, sold:[1080,620,300] },
  { id:'C7', g:5, n:'Tan suede bomber', art:'bomber', c:'#a67a4d', p:'suede', price:899, cost:330, made:420, sold:[120,95,65] },
];

// The author's own edit: 12 cuts, each with one reason.
export const MY_CUTS = {
  J3:'Next to the navy jacket on a rail, almost nobody sees the difference.',
  J5:'A third navy jacket. More than half of its customers take the plain one.',
  J7:'Fewer than half of the jackets made were sold, and it is weak in every region.',
  T3:'Without the midnight jacket it has no partner. Most customers take navy.',
  S4:'A white shirt next to two other white shirts. Eight in ten move to poplin.',
  S6:'Very close to the light blue poplin, at the same price.',
  K3:'Same yarn and almost the same blue as the crew neck.',
  K6:'The colour did not work: about a third of what was made got sold.',
  P4:'The zip is the only difference to the navy polo, and it costs 30 euros more.',
  P5:'Slow in all three regions, and nothing else in the range needs it.',
  C4:'A slimmer version of the navy coat. Better to add a slim fit to that one.',
  C7:'A beautiful piece, but it has the lowest margin and sells only 280 units.',
};
// Slow sellers the author would keep, and why.
export const MY_SAVES = {
  T4:'It completes an outfit with six jackets. Cut it and all six sell less.',
  T5:'The matching half of the pinstripe suit. Without it, the jacket loses sales too.',
  S7:'Slow in Europe, but seven in ten are sold in Asia/Pacific.',
};
