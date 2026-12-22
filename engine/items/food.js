// Food, shown in the eat pose. Slot: food. stages go from full to empty.
// art(left, drawing): every drawing here is laid on a canvas 21 wide, so column 10 is always the middle of the dish.
// The cat's mouth is at column 3 or 4 and its head ends at column 11: keep the left low and the good part right of it.
const art = (left, s) => s.replace(/^\n|\n\s*$/g, '').split('\n').map(r => ('.'.repeat(left) + r.trim()).padEnd(21, '.'));

export default [
  // ----- served in a dish -----
  { id: 'food_kibble', name: 'Kibble', slot: 'food', price: 10, note: 'Crunchy, reliable',
    colorways: { classic: { kibble: '#c98a55', bit: '#f0c070', dish: '#5f9be0', mark: '#ffffff' }, fish: { kibble: '#d98f6a', bit: '#ffd0a8', dish: '#f07f8f', mark: '#fff0dc' }, mint: { kibble: '#a8704a', bit: '#9cc46a', dish: '#55b898', mark: '#f2fff4' }, berry: { kibble: '#b06a5a', bit: '#e0607f', dish: '#8a6fd0', mark: '#ffe9f4' } },
    key: { l: 'kibble+', k: 'kibble', d: 'kibble--', b: 'bit', B: 'bit-' }, dish: 'bowl', crumb: 'kibble',
    stages: [art(4, `
      .....lk......
      ...bBdklk....
      ..lkdlkdbB...
      .lkdbBdlkdlk.
      lkdlkdlkdbBdk`), art(4, `
      .....bB.lk...
      ..lkdlkdbBd..
      .bBdlkdlkdlk.`), art(4, `
      ...lk..bB.lk.`), art(4, `
      .......lk....`)] },

  { id: 'food_stew', name: 'Chicken stew', slot: 'food', price: 18, note: 'Simmered while you studied',
    colorways: { classic: { gravy: '#b5653a', meat: '#f2c48d', carrot: '#ff8f3a', pea: '#7cc24f', bone: '#fff3df', dish: '#d9534a', mark: '#ffe3c0' }, creamy: { gravy: '#e8c88a', meat: '#fbe3bd', carrot: '#ff9a4a', pea: '#6fb552', bone: '#fff6ea', dish: '#4f86b8', mark: '#dff0ff' }, tomato: { gravy: '#d9503a', meat: '#f0b98a', carrot: '#ffc04a', pea: '#8fc95a', bone: '#fff3df', dish: '#4a9a78', mark: '#e6ffe8' } },
    key: { g: 'gravy', G: 'gravy-', h: 'gravy+', m: 'meat', M: 'meat-', n: 'meat+', c: 'carrot', C: 'carrot-', p: 'pea', P: 'pea-', b: 'bone', B: 'bone-', d: 'dish', D: 'dish-', l: 'dish+', w: 'mark' }, crumb: 'gravy',
    dish: art(2, `
      ..ddddddddddddd..
      ddldddddddddddDdd
      D.lddwdwdwdwdD.DD
      ..dddddddddddD...
      ...dDDDDDDDDD....`),
    stages: [art(4, `
      ..........bb.
      ........bbbbb
      ......nmbb.bb
      .....nmmmm...
      ..cc.nmmmM.pp
      .ccCgmmmMMgpP
      hppCgGmMMgccg`), art(4, `
      .......nm....
      .cc...nmmM.p.
      hcCpgGmmMgccg`), art(4, `
      ...pp....cc..
      .hhgggpgggGg.`), art(4, `
      ........p....`)] },

  { id: 'food_tuna', name: 'Tuna', slot: 'food', price: 25, note: 'Straight from the tin',
    colorways: { classic: { tuna: '#f09a94', lid: '#dfe6f0', dish: '#4f8fd0', mark: '#e8edf5' }, albacore: { tuna: '#f7d3b0', lid: '#dfe6f0', dish: '#e2a32e', mark: '#fff6df' }, spicy: { tuna: '#e8603f', lid: '#f0dfa8', dish: '#7a4a9e', mark: '#f7e6ff' } },
    key: { t: 'tuna', l: 'tuna+', d: 'tuna-', o: 'lid', O: 'lid-', h: 'lid++', x: 'dish--', a: 'dish', A: 'dish-', b: 'dish+', m: 'mark', M: 'mark-' }, crumb: 'tuna',
    dish: art(4, `
      mmmmmmmmmmmmm
      abammmaammaaA
      abmxmmmmmmaaA
      abammmaammaaA
      aaaaaaaaaaaAA
      MMMMMMMMMMMMM`),
    stages: [art(4, `
      ............ooo.
      ...........hooOo
      ...........hoOOo
      ....ll....hoOOo.
      ..lttdll..hoOOo.
      .ltdttttd.hoOo..
      lttttdttdt.oo...`), art(4, `
      ............ooo.
      ...........hooOo
      ...........hoOOo
      ..........hoOOo.
      .....lt...hoOOo.
      ..lttdttl.hoOo..
      .tdttttdt..oo...`), art(4, `
      ............ooo.
      ...........hooOo
      ...........hoOOo
      ..........hoOOo.
      ..........hoOOo.
      ..........hoOo..
      ..ttd..lt..oo...`), art(4, `
      ............ooo.
      ...........hooOo
      ...........hoOOo
      ..........hoOOo.
      ..........hoOOo.
      ..........hoOo..
      ...........oo...`)] },

  { id: 'food_shrimp', name: 'Shrimp bowl', slot: 'food', price: 36, note: 'Tails left on, for style',
    colorways: { classic: { shrimp: '#ff9470', stripe: '#ffd2bc', rice: '#fff8ec', leaf: '#7cc24f', dish: '#3f8f9a', mark: '#d8fff4' }, golden: { shrimp: '#f2a640', stripe: '#ffdf9c', rice: '#fff8ec', leaf: '#e0503f', dish: '#3f4f86', mark: '#ffe9a8' }, pink: { shrimp: '#f77f9a', stripe: '#ffd0da', rice: '#f6f0ff', leaf: '#6fc49a', dish: '#7a5ab0', mark: '#ffe0f0' } },
    key: { s: 'shrimp', l: 'shrimp+', S: 'stripe', D: 'shrimp-', t: 'shrimp--', w: 'rice', W: 'rice-', g: 'leaf' }, dish: 'bowl', crumb: 'shrimp',
    stages: [art(2, `
      ..........lsSss...
      ..lsSs...lssSssS..
      .lssSss.lSSsDDsSs.
      lSSsDsSsssD...DSS.
      ssD..DSss......ss.
      sD....sswwwwwwDSS.
      wwwww.DSwwwww.ssst
      wgwwwwttgwgwwtt.tt`), art(2, `
      ..........lsSss...
      .........lssSssS..
      ........lSSsDDsSs.
      ........ssD...DSS.
      ........sD.....ss.
      ..wwww.wwwwwwwDSS.
      .wwwwwwwwgwww.ssst
      wgwwwgwwwwwwwtt.tt`), art(2, `
      ................s.
      ...ww...w.....DSS.
      .wwwwwgwwwwwwwDss.
      wwgwwwwwwwgww.ssst
      wwwwwgwwwwwwwtt.tt`), art(2, `
      ..............s...
      .............sst..
      .............tt.tt`)] },

  { id: 'food_salmon', name: 'Salmon', slot: 'food', price: 50, note: 'Pink and proud',
    colorways: { fresh: { fish: '#ff8a5c', fat: '#ffd9bf', skin: '#8f9bb5', lemon: '#ffd84a', dish: '#f4f0ea', mark: '#7fb0e0' }, smoked: { fish: '#e0604a', fat: '#ffc8a4', skin: '#6a5a6a', lemon: '#b8d95a', dish: '#5a7ab0', mark: '#ffd24a' }, herb: { fish: '#ff9c86', fat: '#ffe6d4', skin: '#6f9a5a', lemon: '#ffc23a', dish: '#f3d08a', mark: '#c9503f' } },
    key: { f: 'fish', l: 'fish+', d: 'fish-', w: 'fat', s: 'skin', S: 'skin-', y: 'lemon', Y: 'lemon-', v: 'lemon++' }, dish: 'plate', crumb: 'fish',
    stages: [art(3, `
      .....llwllfw....
      ...lwlffwfffwd..
      .lfffwfffwfffwd.
      lfffwfffwfffwffy
      .ffwfffwfffwffyv
      ..ssssssssssSSyv
      ..............Yy`), art(3, `
      ........llfw....
      ......l.wfffwd..
      ......wffwfffwd.
      .....fffwfffwffy
      ......fwfffwffyv
      .......sssssSSyv
      ..............Yy`), art(3, `
      ..........lw....
      ............wd..
      .........wfffwd.
      .........fffwffy
      ..........fwffyv
      ..........ssSSyv
      ..............Yy`), art(10, `
      ........y
      .......yv
      ..f....yv
      .sS.f..Yy`)] },

  { id: 'food_feast', name: 'Sunday feast', slot: 'food', price: 95, note: 'Everyone else may have the peas',
    colorways: { roast: { bird: '#d98a3f', bone: '#fff3df', leaf: '#6fb84a', berry: '#e0453f', dish: '#e6ebf5', mark: '#ffffff' }, honey: { bird: '#f0ac4a', bone: '#fff3df', leaf: '#8fc24a', berry: '#8a4fb0', dish: '#e8c25a', mark: '#ffffff' }, dark: { bird: '#a85a34', bone: '#ffeccf', leaf: '#5fa86a', berry: '#ffb13a', dish: '#5f86c4', mark: '#ffffff' } },
    key: { b: 'bird', l: 'bird+', L: 'bird++', d: 'bird-', D: 'bird--', w: 'bone', W: 'bone-', g: 'leaf', G: 'leaf-', r: 'berry', s: 'dish', S: 'dish-', h: 'dish+' }, crumb: 'bird',
    dish: ['shhsssssssssssssssssS', '..SSSSSSSSSSSSSSSSS..'],
    stages: [art(1, `
      .........lllll.....
      .......llLLllbbb...
      ......lLLllbbbbbb..
      .....llllbbbbbbbbww
      ....llbbbdllbbbdwww
      ....lbbbdlLlbbbbdw.
      ...ddbbbdllbbbbbd..
      ...bbbbbdbbbbbbd...
      .gg.dbbbbddddddgg..
      ggrgGddddddddGgrgg.`), art(1, `
      ..........w.bbbb...
      .........wDbbbbbb..
      ........wDbbbbbbbww
      ....l..wDdllbbbdwww
      ....lbbbdlLlbbbbdw.
      ...ddbbbdllbbbbbd..
      ...bbbbbdbbbbbbd...
      .g..dbbbbddddddgg..
      gg..Gddddddddgggrgg`), art(1, `
      ............w......
      .........w.wW...ww.
      .......wWwWw...bww.
      ......wDwDwD.lbbdw.
      ......wDwDwDllbbd..
      ....wwwWwWwWlbbdgg.
      ....dbbbbbdddddgrgg`), art(1, `
      ..............ww.
      .............wwww
      ...........www.ww
      ..ww.....www.....
      .wwwwwwwww.......
      ...ww............`)] },

  { id: 'food_milk', name: 'Cat milk', slot: 'food', price: 16, note: 'Leaves a moustache',
    colorways: { plain: { milk: '#fffaf0', glass: '#b9dcf0', cap: '#4f8fe0', dish: '#f08a9a', mark: '#ffffff' }, strawberry: { milk: '#ffc4d4', glass: '#d6e4f4', cap: '#e0457f', dish: '#7cc4b0', mark: '#ffffff' }, honey: { milk: '#ffe2a0', glass: '#cfe4ea', cap: '#e08a2e', dish: '#7a8fd8', mark: '#ffffff' }, cocoa: { milk: '#c4906a', glass: '#d6e4f4', cap: '#7a4a34', dish: '#ffc25a', mark: '#ffffff' } },
    key: { m: 'milk', M: 'milk-', g: 'glass', G: 'glass-', h: 'glass++', c: 'cap', C: 'cap-', k: 'cap+', o: 'glass!', d: 'dish', D: 'dish-', l: 'dish+' }, crumb: 'milk',
    stages: [art(1, `
      .............kccC.
      .............kccC.
      ..............hg..
      .............hmmG.
      ............hmmmMG
      ............mmmmmM
      ............mcmcmM
      ............mcccmM
      ............mcccmM
      ..mmmmmmmm..mmcmmM
      .mmmmmmmmmm.mmmmmM
      ldddddddddDomMMMM.
      .ddddddddD........
      ..DDDDDDD.........`), art(1, `
      .............kccC.
      .............kccC.
      ..............hg..
      .............hggG.
      ............hggggG
      ............hggggG
      ............mcmcmM
      ............mcccmM
      ............mcccmM
      ............mmcmmM
      ..mmmmmmmmm.mmmmmM
      ldddddddddDomMMMM.
      .ddddddddD........
      ..DDDDDDD.........`), art(1, `
      .............kccC.
      .............kccC.
      ..............hg..
      .............hggG.
      ............hggggG
      ............hggggG
      ............hcgcgG
      ............hcccgG
      ............hcccgG
      ............hgcggG
      ....mmmm....mmmmmM
      ldddddddddDomMMMM.
      .ddddddddD........
      ..DDDDDDD.........`), art(1, `
      ............hhgg....
      ldddddddddD.gggggh.k
      .ddddddddDohgggggggc
      ..DDDDDDD..gGGGGG.kc
      ............GGGG....`)] },

  { id: 'food_cheese', name: 'Cheese cube', slot: 'food', price: 24, note: 'The holes are free',
    colorways: { classic: { cheese: '#ffcf45', hole: '#d98a1e', mouse: '#a9a4b8', ear: '#ffb0c0', dish: '#c08a55', mark: '#e8c08a' }, blue: { cheese: '#f0eadc', hole: '#6f94c8', mouse: '#c08a62', ear: '#ffb0c0', dish: '#6a7fae', mark: '#c8d6f0' }, red: { cheese: '#ff9f4a', hole: '#c95a2a', mouse: '#e8e0ea', ear: '#ff9fb4', dish: '#7a9a5a', mark: '#d8e8b0' } },
    key: { t: 'cheese++', y: 'cheese', d: 'cheese-', D: 'hole', m: 'mouse', M: 'mouse-', e: 'ear', o: 'mouse!' }, dish: 'mat', crumb: 'cheese',
    stages: [art(6, `
      ...tttttttttt
      ..tttttttttdd
      .tttttttttddd
      yyyyyyyyyyddd
      yDDyyyyyyyddd
      yDdyyyDDyyDdd
      yyyyyDDDdyddd
      yyyyyDDddydd.
      yyDyyyyyyyd..`), art(8, `
      ....ttttttt
      ...tttttttdd
      .y.yyyyyyddd
      yyyyyyyyyddd
      yyyyDDyyyDdd
      yyyDDDdyyddd
      .yyDDddyydd.
      Dyyyyyyyyd..`), art(10, `
      .....ttt..
      ..y.ttttd.
      .yyyyyyddd
      .yDdyyyDdd
      yyddyyydd.
      yyyyyyyd..`), art(11, `
      .mm.mm..
      .memem..
      .mmmmm..
      .omoMmy.
      .mmmMMyy`)] },

  { id: 'food_cake', name: 'Birthday cake', slot: 'food', price: 80, note: 'Make a wish, then a mess',
    colorways: { berry: { icing: '#ff8fb4', sponge: '#ffdf9c', cream: '#fff8ec', candle: '#5fb4f0', flame: '#ffc83a', dish: '#8fd0c4', mark: '#ffffff' }, choco: { icing: '#8a5038', sponge: '#d99a62', cream: '#fff0d8', candle: '#ff7f9a', flame: '#ffc83a', dish: '#f0b0c4', mark: '#ffffff' }, mint: { icing: '#7fd8b4', sponge: '#fff0c0', cream: '#ff9f8a', candle: '#b07ae0', flame: '#ffc83a', dish: '#7f96dc', mark: '#ffffff' }, lemon: { icing: '#ffe05a', sponge: '#fff4cf', cream: '#ff9a4a', candle: '#4fb88a', flame: '#ff9a3a', dish: '#f4f0ea', mark: '#ffffff' } },
    key: { i: 'icing', I: 'icing-', j: 'icing+', s: 'sponge', S: 'sponge-', c: 'cream', C: 'cream-', k: 'candle', K: 'candle-', f: 'flame', F: 'flame+' }, dish: 'plate', crumb: 'sponge',
    stages: [art(6, `
      ..f...f...f..
      ..F...F...F..
      ..k...k...k..
      ..k...k...k..
      .jjjjjiiiiii.
      jjjiiiiiiiiiI
      jsiissiisiisI
      sssissssissSS
      cccccccccccCC
      ssssssssssSSS`), art(9, `
      ...f...f..
      ...F...F..
      ...k...k..
      ...k...k..
      ..jjiiiii.
      .jiiiiiiiI
      .siisiisiI
      ssissssiSS
      .ccccccccC
      ssssssssSS`), art(12, `
      ....f..
      ....F..
      ....k..
      ....k..
      ..jiii.
      .jiiiiI
      .siisiI
      sssissS
      .ccccCC
      ssssSSS`), art(12, `
      ....k.
      ....K.
      .s.iki`)] },

  { id: 'food_sushi', name: 'Sushi board', slot: 'food', price: 65, note: 'Eaten in one bite, twice',
    colorways: { salmon: { fish: '#ff8f5c', fat: '#ffd9bf', rice: '#fff8ec', nori: '#35594a', egg: '#ffd257', dish: '#c08a55', mark: '#e8c08a' }, tuna: { fish: '#e0455a', fat: '#ffb0b4', rice: '#fff8ec', nori: '#35594a', egg: '#ff9f4a', dish: '#4a4a5e', mark: '#8a8aa4' }, garden: { fish: '#8fca5a', fat: '#d8f0a8', rice: '#fdf4e0', nori: '#4a4464', egg: '#ff9a7a', dish: '#e0a86a', mark: '#ffe0b0' } },
    key: { f: 'fish', F: 'fish-', w: 'fat', r: 'rice', R: 'rice-', n: 'nori', N: 'nori+', e: 'egg', E: 'egg-', h: 'egg+', d: 'dish', D: 'dish-' }, crumb: 'rice',
    dish: ['ddddddddddddddddddddd', '..DDD...........DDD..'],
    stages: [art(0, `
      ........rrrr.hhnnee..
      .fwffw.rrffrrhhnneeE.
      fwffwfFrffffreennEEE.
      frffwfFnrffrnrrnnrrr.
      rrrrrrRnnnnnnrrnnrrR.
      .rrrrR..NnnN..rnnrR..`), art(7, `
      .rrrr.hhnnee..
      rrffrrhhnneeE.
      rffffreennEEE.
      nrffrnrrnnrrr.
      nnnnnnrrnnrrR.
      .NnnN..rnnrR..`), art(13, `
      hhnnee.
      hhnneeE
      eennEEE
      rrnnrrr
      rrnnrrR
      .rnnrR.`), art(13, `
      ...r.nn`)] },

  { id: 'food_ramen', name: 'Ramen', slot: 'food', price: 55, note: 'Slurping is encouraged',
    colorways: { shoyu: { noodle: '#ffdc7a', egg: '#fff8ec', yolk: '#ff9f2e', nori: '#3f6a52', swirl: '#ff7f9f', stick: '#c9824a', dish: '#d9403f', mark: '#fff0dc' }, miso: { noodle: '#ffd08a', egg: '#fff8ec', yolk: '#ffb82e', nori: '#4f6a3f', swirl: '#f0709a', stick: '#8a4a3a', dish: '#3f5f9e', mark: '#dfeaff' }, spicy: { noodle: '#ff9f5a', egg: '#fff8ec', yolk: '#ffc02e', nori: '#3f6a52', swirl: '#ff6f8f', stick: '#e0b070', dish: '#4a4458', mark: '#ff7f5a' } },
    key: { n: 'noodle', N: 'noodle-', o: 'noodle+', e: 'egg', E: 'egg-', y: 'yolk', a: 'nori', A: 'nori-', s: 'swirl', k: 'stick+', K: 'stick', d: 'dish', D: 'dish-', l: 'dish+', w: 'mark' }, crumb: 'noodle',
    dish: art(2, `
      ddddddddddddddddd
      dlddddddddddddddD
      .wdwwdwwdwwdwwdw.
      ..dddddddddddDD..
      ....DDDDDDDDD....`),
    stages: [art(3, `
      ............k....
      ............k...k
      ............k...k
      .........aaak..k.
      .........aaak..k.
      ....eee..aaak.k..
      ...eeyye.aaak.k..
      .oneyyyeoeesksAn.
      onNneyeenesseoNn.
      nNnnNnnNeesenNno.`), art(3, `
      ............k....
      ............k...k
      ............k...k
      ............k..k.
      ............k..k.
      .........aaak.k..
      ....on...aaak.k..
      ..onNno.eesksnno.
      onNnnNnnesenNnon.`), art(3, `
      ............k....
      ............k...k
      ............k...k
      ............k..k.
      ............k..k.
      ............k.k..
      ............k.k..
      ...on.......k.k..
      ..nNnno..nnnNnn..`), art(3, `
      .............o.
      kkkkkkkkkkkkkKno
      ............n..`)] },

  { id: 'food_dumplings', name: 'Steamed dumplings', slot: 'food', price: 45, note: 'Little pillows of good news',
    colorways: { pork: { dough: '#fff4e0', top: '#ff9a5a', dish: '#d9a45c', mark: '#a8703a' }, spinach: { dough: '#cfe89a', top: '#ff7f6a', dish: '#c9935a', mark: '#8a5a34' }, beet: { dough: '#ffc0d0', top: '#a8d85a', dish: '#e0b878', mark: '#a87a4a' } },
    key: { w: 'dough', h: 'dough+', W: 'dough-', V: 'dough--', t: 'top', d: 'dish', l: 'dish+', D: 'dish-', m: 'mark' }, crumb: 'dough',
    dish: art(2, `
      llllllllllllllldd
      dmddmddmddmddmddD
      mddmddmddmddmddmD
      mmmmmmmmmmmmmmmmm
      dmddmddmddmddmddD
      DDDDDDDDDDDDDDDDD`),
    stages: [art(3, `
      ............t..
      ...t......wVwV.
      .wVwVw...hwVwVw
      hwVwVwW.hwwwwwW
      hwwwwwWVhwwwwwW
      wwwwwWWVwwwwwWW`), art(3, `
      ............t..
      ..........wVwV.
      .........hwVwVw
      ...tw...hwwwwwW
      ..wtwWW.hwwwwwW
      .wwwwWW.wwwwwWW`), art(10, `
      ..ttww.
      .httVwW
      .wwwwwW
      wwwwwWW`), art(10, `
      ...wt..`)] },

  { id: 'food_popcorn', name: 'Popcorn', slot: 'food', price: 20, note: 'For watching birds with',
    colorways: { butter: { corn: '#fff3cf', gold: '#ffc83f', dish: '#e0453f', mark: '#fff6ea' }, caramel: { corn: '#f7c67a', gold: '#c97a34', dish: '#3f86d9', mark: '#fff6ea' }, berry: { corn: '#ffd4e4', gold: '#ff7fae', dish: '#8a5fd0', mark: '#fff0c0' }, mint: { corn: '#f2fff0', gold: '#8fd8a4', dish: '#2f9a86', mark: '#fff6ea' } },
    key: { p: 'corn', P: 'corn-', y: 'gold', d: 'dish', D: 'dish-', w: 'mark', W: 'mark-' }, crumb: 'corn',
    dish: art(6, `
      ddwwdddwwddD
      ddwwdddwwddD
      .dwwdddwwdD.
      .dwwdddwwdD.
      .dwwdddwwdD.
      .DWWDDDWWDD.`),
    stages: [art(6, `
      ....pp......
      ...pppy.pp..
      .ppypPppppy.
      pppPppypPppp
      ypPppyppPpyP`), art(6, `
      ......pp....
      .pp.ppppypp.
      pppyppPppypP`), art(6, `
      ...pp...yp..
      .ppypP.pppP.`), art(6, `
      ........pp..`)] },

  { id: 'food_ice_cream', name: 'Ice cream sundae', slot: 'food', price: 40, note: 'Worth the cold nose',
    colorways: { trio: { a: '#ff9fbe', b: '#fff0c4', c: '#a8693f', cherry: '#e0303f', wafer: '#e8a855', dish: '#a8dcf0', mark: '#ffffff' }, mint: { a: '#8fe0bc', b: '#ffffee', c: '#6f4a3c', cherry: '#e0303f', wafer: '#e8a855', dish: '#f0c4e0', mark: '#ffffff' }, sorbet: { a: '#ffb04a', b: '#ff7f8a', c: '#b48ae8', cherry: '#6fb84a', wafer: '#f0c07a', dish: '#c4e8c8', mark: '#ffffff' } },
    key: { a: 'a', A: 'a-', i: 'a+', b: 'b', B: 'b-', j: 'b+', c: 'c', C: 'c-', k: 'c+', r: 'cherry', R: 'cherry+', s: 'cherry-', w: 'wafer', W: 'wafer-', d: 'dish', D: 'dish-', l: 'dish++' }, crumb: 'b',
    dish: art(6, `
      ddddddddddddd
      .lddddddddDd.
      ..lddddddDd..
      ....ddDDd....
      ...ddddddd...`),
    stages: [art(6, `
      .....Rr..ww..
      .....rrs.wWw.
      ...jjbbb.Www.
      ..jjbbbbBwWw.
      ..jbbbbbBWw..
      .iiabbbckkcC.
      iiaaaAkkccccC
      iaaaaAkcccccC`), art(6, `
      .........ww..
      .........wWw.
      .........Www.
      ....b.jbbwWw.
      ...bbbbbBWw..
      ..iabbbckkcC.
      .iaaaAkkccccC`), art(6, `
      .......kkc...
      ..b.a.kccccC.
      .aabaacccccC.`), art(6, `
      .........rs..`)] },

  { id: 'food_grass', name: 'Cat grass', slot: 'food', price: 12, note: 'Counts as a salad',
    colorways: { wheat: { blade: '#6fc24a', soil: '#7a5040', dish: '#e08a5a', mark: '#fff0dc' }, oat: { blade: '#a4cc4a', soil: '#6a4a40', dish: '#6fa8dc', mark: '#ffffff' }, blue: { blade: '#4fb894', soil: '#5a4650', dish: '#f0c04a', mark: '#fff8e0' } },
    key: { g: 'blade', h: 'blade+', G: 'blade-', s: 'soil', d: 'dish', D: 'dish-', l: 'dish+', w: 'mark' }, crumb: 'blade',
    dish: art(5, `
      ddddddddddddd
      DDDDDDDDDDDDD
      .lddwdwdwddD.
      .lddwwwwwddD.
      ..dddwwwddD..
      ..dDDDDDDDD..`),
    stages: [art(3, `
      ............h..
      .......h...hg..
      ...h...hg.hg..h
      ...hg..hg.hg.hg
      h..hg.Ghg.hGGhg
      hg.GhgGhgGhGhg.
      .hgGhgGhgGhGhg.
      ..hgGgGhGhgGhg.`), art(3, `
      ............h..
      ...........hg..
      .......h..hg..h
      .......hg.hg.hg
      ...hg.Ghg.hGGhg
      ...GggGggGhGhg.
      ..hgGgGhGhgGhg.`), art(3, `
      ...........g...
      ....g..g..hg.g.
      ...hgGghGhgGhg.`), art(3, `
      ....s.gs.sgs...`)] },

  { id: 'food_fish', name: 'Whole grilled fish', slot: 'food', price: 60, note: 'Leaves a very good skeleton',
    colorways: { mackerel: { fish: '#6fa4cf', belly: '#e6f0f5', bone: '#fff3df', dish: '#f0a05a', mark: '#ffffff' }, snapper: { fish: '#f0685a', belly: '#ffd6c0', bone: '#fff6ea', dish: '#5f9fd0', mark: '#ffffff' }, trout: { fish: '#a8a45a', belly: '#f7e6b8', bone: '#fff6ea', dish: '#c46a8a', mark: '#ffffff' } },
    key: { f: 'fish', F: 'fish-', l: 'fish+', g: 'fish--', w: 'belly', W: 'belly-', b: 'bone', B: 'bone-', o: 'fish!', x: 'bone!' }, dish: 'mat', crumb: 'belly',
    stages: [art(1, `
      .......lfff........
      f....lllffffff.....
      ff.llfgffgfffFff...
      ffffflfgffgffFfoff.
      .fffffffffffffFffff
      fffwwwwwwwwwwwFwww.
      ff...wwwwwwwwwww...
      f......ff..........`), art(1, `
      ..........ff.......
      f........lffff.....
      ff......lffgffFff..
      fff.b.b.bffgffFfoff
      .ffbbbbbbffffffFfff
      fff.b.b.bwwwwwFwww.
      ff......wwwwwwwww..
      f..................`), art(1, `
      ..............ff...
      f............ffff..
      ff..b.b.b.b.bfFfff.
      fff.b.b.b.b.bfFfoff
      .ffbbbbbbbbbbffFfff
      fff.b.b.b.b.bwFwww.
      ff..b.b.b.b.bwwww..
      f..................`), art(1, `
      b............bbb...
      bb..b.b.b.b.bbbbb..
      .bb.b.b.b.b.bbxxbb.
      ..bbbbbbbbbbbbxxbbb
      .bb.B.B.B.B.Bbbbbb.
      bb..B.B.B.B.BBBb...
      b............BBB...`)] },

  { id: 'food_drumstick', name: 'Roast drumstick', slot: 'food', price: 32, note: 'Guarded like a trophy',
    colorways: { golden: { meat: '#d98a3f', bone: '#fff3df', leaf: '#74c24a', dish: '#e0605a', mark: '#ffffff' }, sticky: { meat: '#a8482e', bone: '#fff3df', leaf: '#8fcf5a', dish: '#f2c04f', mark: '#ffffff' }, herb: { meat: '#c9a04a', bone: '#fff6ea', leaf: '#4f9a4a', dish: '#7f8fd8', mark: '#ffffff' } },
    key: { m: 'meat', l: 'meat+', L: 'meat++', d: 'meat-', D: 'meat--', w: 'bone', W: 'bone-', g: 'leaf', G: 'leaf-' }, dish: 'plate', crumb: 'meat',
    stages: [art(3, `
      ....lllll.......
      ..llLLllmmm.....
      .llLLllmmmmm..ww
      .lLLllmmmmmmmwww
      llllmmmmmmmmwww.
      lmmmmmmmmdDDWWww
      .mmmmmmddDgg..WW
      gdddddddDggGg...`), art(3, `
      .......lm.......
      .....lllmmm.....
      ......lmmmmm..ww
      .....mmmmmmmmwww
      ....mmmmmmmmwww.
      .....mmmmdDDWWww
      ......mddDgg..WW
      .g..dddDDggGg...`), art(3, `
      ..............ww
      ..ww.....mmm.www
      ..wwwwwwmmmmwww.
      ...wwwwwwmmDWWww
      ..ww.....dD...WW
      ..WW............`), art(3, `
      ..ww..........ww
      ..www........www
      ...wwwwwwwwwww..
      ...wWWWWWWWWWW..
      ..www........www
      ..WW..........WW`)] },

  // ----- baked and sweet, on a plate -----
  { id: 'food_pancakes', name: 'Pancake stack', slot: 'food', price: 30, note: 'Best eaten on the sofa',
    colorways: { maple: { cake: '#e8a552', side: '#ffe3a8', syrup: '#a8501e', butter: '#fff09a', dish: '#7fb8e0', mark: '#ffffff' }, berry: { cake: '#e0a05a', side: '#ffe3b0', syrup: '#c42f5f', butter: '#fff8ec', dish: '#a8d88a', mark: '#ffffff' }, choco: { cake: '#a8683f', side: '#dca06a', syrup: '#4f2c24', butter: '#ffd0dc', dish: '#ffb45a', mark: '#ffffff' } },
    key: { b: 'cake', B: 'cake-', a: 'cake+', p: 'side', P: 'side-', s: 'syrup', S: 'syrup-', h: 'syrup++', y: 'butter', Y: 'butter-' }, dish: 'plate', crumb: 'cake',
    stages: [art(5, `
      .....yyyY.....
      ..aasyyyYsbb..
      .asshsyYsssssb
      aasssssssssssB
      .ppsspppsspsP.
      aabsbbbbsbbsbB
      .ppsppppsppsP.
      aabbbbbbsbbbbB
      .pppppppppppP.`), art(6, `
      ......yyY....
      ..aassyyYssb.
      .assshsssssssB
      ..psspppsspsP.
      .absbbbbsbbsbB
      ..pspppppppsP.`), art(8, `
      .....yY....
      ..assyYssb.
      .asshssssssB
      ..pspppsspP.`), art(10, `
      ....sS..
      .s.sshs.`)] },

  { id: 'food_doughnut', name: 'Doughnut', slot: 'food', price: 22, note: 'The hole goes first',
    colorways: { pink: { icing: '#ff8fbc', dough: '#e0a050', dust: '#fff2a0', dish: '#8fd4e0', mark: '#ffffff' }, choco: { icing: '#7a4632', dough: '#e0a35c', dust: '#ff9fb4', dish: '#ffd27a', mark: '#ffffff' }, sky: { icing: '#7fc4f7', dough: '#e8b066', dust: '#ffffff', dish: '#f79fa8', mark: '#ffffff' }, matcha: { icing: '#a8cc6a', dough: '#c98a4a', dust: '#fff6d8', dish: '#b49ae0', mark: '#ffffff' } },
    key: { i: 'icing', I: 'icing-', j: 'icing+', b: 'dough', B: 'dough-', l: 'dough+', s: 'dust' }, dish: 'plate', crumb: 'dough',
    stages: [art(6, `
      ....jjjji....
      ..jjisiiiii..
      .jiiiiiisiiI.
      jisiiiiiiiisI
      jiiiB...Biiii
      jiisB...BisiI
      bijiii.iiiiib
      bbiisiiiisibB
      .bbbiibbiibB.
      ...bBBBBBB...`), art(8, `
      ....jji....
      ...siiiii..
      ...iiisiiI.
      .iiiiiiiisI
      .iB...Biiii
      .iB...BisiI
      bbiii.iiiiib
      bisiiiisibB
      .bbiibbiibB
      ..bBBBBBB..`), art(12, `
      ..ii...
      ..isiI.
      ..iiisI
      ..Biiii
      .iBisiI
      iiiiibB
      isisibB
      biibbB.
      .BBB...`), art(13, `
      ...s..
      .b..bs`)] },

  { id: 'food_pizza', name: 'Pizza slice', slot: 'food', price: 28, note: 'Crust is for later',
    colorways: { salami: { cheese: '#ffd257', top: '#e0453a', herb: '#5fa83f', crust: '#d9954a', dish: '#8fb8e8', mark: '#ffffff' }, veggie: { cheese: '#ffe08a', top: '#6fb84a', herb: '#ff7a4a', crust: '#c98a4a', dish: '#f0a0a0', mark: '#ffffff' }, seafood: { cheese: '#ff9a5a', top: '#ffd8d0', herb: '#4f9a6a', crust: '#e0a860', dish: '#6f86c8', mark: '#ffffff' } },
    key: { y: 'cheese', Y: 'cheese-', h: 'cheese+', r: 'top', R: 'top-', g: 'herb', c: 'crust', C: 'crust-', l: 'crust+' }, dish: 'plate', crumb: 'cheese',
    stages: [art(3, `
      ..............lc
      ...........hh.lc
      ........hhyyyylc
      .....hhyyrryyycc
      ..hhyyyyrrrRyycc
      hhyrryyyyrRyyycC
      hyrrrRyygyyyrrcC
      .yyrRyyyyygyrRcC
      ...yyyyyyyyyyycC
      ....y..YYyyyYycC
      .......y...Y..CC`), art(3, `
      ..............lc
      ...........hh.lc
      ........hhyyyylc
      .......yyrryyycc
      ......yyrrrRyycc
      .......yyrRyyycC
      .....yyygyyyrrcC
      ......yyyygyrRcC
      ......yyyyyyyycC
      .......YYyyyYycC
      .......y...Y..CC`), art(11, `
      ......lc
      ......lc
      ..y.yylc
      ..yyyycc
      ...Ryycc
      ..yyyycC
      .yyyrrcC
      ..gyrRcC
      ...yyycC
      ...yYycC
      ......CC`), art(9, `
      ....lllll..
      ..llcccccc.
      .lcccCCCccC
      ccCC....CCC`)] },

  { id: 'food_taco', name: 'Taco', slot: 'food', price: 34, note: 'Falls apart with dignity',
    colorways: { classic: { shell: '#ffc857', leaf: '#74c24a', meat: '#a85a34', salsa: '#e8483a', dish: '#4fb0a4', mark: '#ffffff' }, fish: { shell: '#f7dfa8', leaf: '#b06ac0', meat: '#ff9f7a', salsa: '#fff2c0', dish: '#f08a4a', mark: '#ffffff' }, blue: { shell: '#7f8fc8', leaf: '#8fd05a', meat: '#c97a44', salsa: '#ffc83f', dish: '#e87a8a', mark: '#ffffff' } },
    key: { s: 'shell', l: 'shell+', S: 'shell-', D: 'shell--', g: 'leaf', G: 'leaf-', m: 'meat', M: 'meat-', r: 'salsa', R: 'salsa-' }, dish: 'plate', crumb: 'shell',
    stages: [art(4, `
      ......gg.rr.....
      ...gggGrrRggg...
      ..mgGllllllGrrg.
      .mmlllssssssSRgg
      grlllsssSssssSmg
      gllsssssssssssSm
      rlsssSssssssSsSg
      lsssssssssSssssS
      lssssssssssssSSS
      .SSSSSSSSSSSSSS.`), art(7, `
      ....gg.rr....
      ...gGrrRggg..
      ....lllssGrrg
      .g..sssssssSR
      gmsssssSssssS
      .rssssssssssS
      ..sssSsssssSs
      .ssssssssSsss
      ..ssssssssSSS
      .SSSSSSSSSSS.`), art(12, `
      ..gr....
      ...srgg.
      .gsssssR
      ..sSsssS
      ..sssssS
      .sssssSs
      ..ssssSS
      .SSSSSS.`), art(12, `
      ..g....
      .s.r.sS`)] },

  { id: 'food_watermelon', name: 'Watermelon slice', slot: 'food', price: 18, note: 'Ninety percent splash',
    colorways: { red: { flesh: '#ff5f6a', rind: '#4fa84a', white: '#f2ffd8', seed: '#4a2a30' }, yellow: { flesh: '#ffd04a', rind: '#5fae5a', white: '#fffbe0', seed: '#5a3a2a' }, pink: { flesh: '#ff8fb8', rind: '#3f9a86', white: '#f0fff0', seed: '#5a2a4a' } },
    key: { r: 'flesh', R: 'flesh-', l: 'flesh+', s: 'seed', w: 'white', g: 'rind', G: 'rind-' }, crumb: 'flesh',
    stages: [art(3, `
      .........lr......
      ........lrrr.....
      .......lrrrrr....
      ......lrrsrrrr...
      .....lrrrrrrrrr..
      ....lrsrrrrrsrR..
      ...lrrrrrsrrrrRR.
      ..lrrrsrrrrrrrrRR
      .wrrrrrrrrrsrrRRw
      .gwwwwwwwwwwwwwwg
      ..gGggGggGggGggG.`), art(3, `
      .........lr......
      ........lrrr.....
      .........rrrr....
      ........rsrrrr...
      ......r.rrrrrrr..
      ......rrrrrrsrR..
      .......rrsrrrrRR.
      ..l.r.rrrrrrrrrRR
      .wrrrrrrrrrsrrRRw
      .gwwwwwwwwwwwwwwg
      ..gGggGggGggGggG.`), art(3, `
      ............r....
      ...........rrr...
      ............rsR..
      ...........rrrRR.
      ....r...r.rrrrrRR
      .wrrrrrrrrrsrrRRw
      .gwwwwwwwwwwwwwwg
      ..gGggGggGggGggG.`), art(3, `
      .g...s.......s.g.
      .gww.........wwg.
      ..ggwwwwwwwwwgg..
      ....GGGGGGGGG....`)] },

  { id: 'food_bubble_tea', name: 'Bubble tea', slot: 'food', price: 38, note: 'Chasing the last pearl',
    colorways: { milk: { tea: '#d9a272', pearl: '#4a2e34', straw: '#ff6f8f', cup: '#dff0f7' }, taro: { tea: '#c0a0e8', pearl: '#4a3058', straw: '#5fc4a4', cup: '#f0eafa' }, matcha: { tea: '#a8cc7a', pearl: '#3f3a34', straw: '#ffb03f', cup: '#eef7e4' }, mango: { tea: '#ffbf4a', pearl: '#e0553f', straw: '#5fa4e8', cup: '#fff4d8' } },
    key: { t: 'tea', T: 'tea-', u: 'tea+', o: 'pearl', s: 'straw', S: 'straw-', c: 'cup', C: 'cup-', h: 'cup++' }, crumb: 'tea',
    stages: [art(8, `
      ......ss..
      .....ss...
      .....ss...
      cccccsscccc
      hcccccccccC
      .uuttttttT.
      .uuttttttT.
      .uttttttTT.
      ..uttttTT..
      ..uttttTT..
      ..ototoTo..
      ..toototo..
      ..oototoo..`), art(8, `
      ......ss...
      .....ss....
      .....ss....
      cccccsscccc
      hcccccccccC
      .hcccsscCC.
      .hcccsscCC.
      .hcccsscCC.
      ..uuttttT..
      ..uttttTT..
      ..ototoTo..
      ..toototo..
      ..oototoo..`), art(8, `
      ......ss...
      .....ss....
      .....ss....
      cccccsscccc
      hcccccccccC
      .hcccsscCC.
      .hcccsscCC.
      .hcccsscCC.
      ..hccsscC..
      ..hccsscC..
      ..hccsscC..
      ..uottttT..
      ..oototoo..`), art(4, `
      ........hc......
      ...hcccchc......
      ..hccccccc......
      ..hccccccc......
      ..cccccccssssss.
      oo.CCCCCcC......`)] },

  // ----- held in both paws -----
  { id: 'food_biscuit', name: 'Fish biscuit', slot: 'food', price: 8, note: 'Held in both paws',
    held: true,                        // no dish: the cat sits up and nibbles it
    colorways: { golden: { biscuit: '#e6a94f' }, salmon: { biscuit: '#ff9a7a' }, matcha: { biscuit: '#a4bf62' } },
    key: { b: 'biscuit', l: 'biscuit+', d: 'biscuit-', o: 'biscuit!' }, crumb: 'biscuit',
    stages: [['....lll..', '.b.lbbbb.', '.bbbbobb.', '.b.dbbbd.', '....ddd..'], ['....l....', '.b.lbb...', '.bbbbb...', '.b.dbb...', '....dd...'], ['.........', '.b.l.....', '.bbb.....', '.b.d.....', '.........'], ['.........', '.b.......', '.bb......', '.b.......', '.........']] },

  { id: 'food_strawberry', name: 'Strawberry', slot: 'food', price: 14, note: 'Sniffed, licked, approved',
    held: true,
    colorways: { red: { fruit: '#f0404f', leaf: '#6fc24a', seed: '#ffe08a' }, white: { fruit: '#ffd8d8', leaf: '#7fc45a', seed: '#e0506a' }, golden: { fruit: '#ffb53f', leaf: '#5fae5a', seed: '#fff4c0' } },
    key: { r: 'fruit', l: 'fruit+', R: 'fruit-', g: 'leaf', G: 'leaf-', s: 'seed' }, crumb: 'fruit',
    stages: [['..gGgGg..', '.lrgrgrr.', '.lsrrsrR.', '..rrsrR..', '...rRR...', '.........'], ['..gGgGg..', '...rgrrr.', '....rsrR.', '...rsrR..', '...rRR...', '.........'], ['..gGgGg..', '....rgr..', '.....rR..', '.........', '.........', '.........'], ['..gGgGg..', '....g....', '.........', '.........', '.........', '.........']] },

  { id: 'food_cookie', name: 'Chocolate chip cookie', slot: 'food', price: 12, note: 'Baked for exactly one cat',
    held: true,
    colorways: { classic: { cookie: '#e8b066', chip: '#6a3a28' }, double: { cookie: '#8a5238', chip: '#fff0d0' }, candy: { cookie: '#f2cc8a', chip: '#f0506f' } },
    key: { c: 'cookie', l: 'cookie+', d: 'cookie-', o: 'chip' }, crumb: 'cookie',
    stages: [['..lllcc..', '.llccocc.', '.locccccd', '.cccocccd', '..ccdod..', '.........'], ['.....cc..', '..l.cocc.', '.locccccd', '.cccocccd', '..ccdod..', '.........'], ['.........', '......cc.', '....ccccd', '...cocccd', '...cdod..', '.........'], ['.........', '.........', '......c..', '...o...d.', '.........', '.........']] },
];
