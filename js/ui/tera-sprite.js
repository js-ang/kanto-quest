// Terastallized battle sprites. The animated sprite is rebuilt frame by frame: its body turns to
// crystal (facets cut into its own colors) and the Tera type's jewel is drawn on its head, following
// the head as it moves. The result is a new GIF, so the battle screen shows it like any other sprite.
// If the sprite can't be loaded, the normal one stays, with the glow around it.

// ---------- Tera jewels ----------
// Pixel art of each type's jewel, 32 pixels wide: its colors, then its rows ('.' is empty, any other
// character is a color's place in the list).
const TERA_JEWEL_ART = {
  Normal: ['5a5468 b87a1c a58230 e8b040 f2c14a afa9aa 9aa4c8 b0b1c4 f4d064 bebfd1 b7bfdc c3cbe6 d1d4e5 e9e4da dfe4f6 e6e9f5 e7eaf5 f4f2ec edeff8 eef1fb f0f2f9 f7f8ff ffffff',
    '.......000000000000000000/......0mmmmmjjjjjjjjaaaaa0/.....0mmmmmjjjjjjjjjjaaaaa0/.....0mmmmmmjjjjjjjjjaaaaa0/.....0mmmmmmmjjjjjjjjaaaaa0/....0mmmmmjmjjjjjjjjjjaaaaa0/....0llllleeeeeebbbbbb666660/.....0llllleeeeebbbbb666660/......0lllleeeeebbbbb66660/......0lllleeeeebbbbb66660/.......0lllleeeebbbb66660/........0llleeeebbbb6660/........0llleeeebbbb6660/....000..0llleeebbb6660..000/...0kgg0..0lleeebbb660..0kgg0/..0kmfgg0..0lleebb660..0kmfgg0/..0ifff90.00lleebb6600.0ifff90/..0ifff900400leebb600400ifff90/..0cc7770.0400leb60040.0cc7770/...0c770..0140leb60410..0c770/....03300..0400eb0040..00300/.....03330.0140000410.03330/......03330004000040003330/.......003hhhhd22ddd55300/........0hhhh228822d5550/........0hhhh28m882d5550/........0hhhh28888255550/.........0hhh2288225550/..........0hhdd22dd550/...........0000000000'],
  Fighting: ['5c1420 7d2c36 9b202b b83d3a ae5039 cc423b e0483c 31ada9 e8693c e45e53 e85e5e e66d63 35c9be e97f76 ec918a 86dfd8 f1ada7 f4b49e 9ae4de ffffff',
    '.........000000000000000/........0ggg6ddd699965550/........0gjg1ddd199915550/.......0gjjj1ddd199915550/.......0ggjg1ddd1999155560/.......0gggg1ddd1999155560/.......0gggg1ddd1999155560/.......0gggg1ddd1999155560/.......0611111111111111160/.......06eeeeeeeeeee666660/.......06eeeeeeeeeeee66660/.......06eeeeeeeeeeee6660/.......06eeeeeeeeeee6660/........011111111111660...0/.........0666666666660..0070/.......00.00bbb333330.00770/......0ff000bbb333330077770/.......0fffffffffffff77770/........0fffffffffff77700/........00fffffffff70000/.......0i0000bb33330..0c0/........0ii00bb3333000cc0/........0iiiccccccccccc0/.........0iiiccccccccc0/.........0hhhh822888440/........0hhhh22aa2284440/........0hhhh2ajaa284440/........0hhhh2aaaa244440/.........0hhh22aa224440/..........0hh882288440/...........0000000000'],
  Flying: ['28506c b03050 369973 2382a2 37a076 3aad7d ba4c6a bf4e6c 3dbf85 d65674 e05a78 db6e8e 69d4a4 6cd5a5 f3839a 5ed0e8 8bdeb8 f48ca2 f396af f599ac a1e4c6 f5a3b9 aee8ce f8b5c3 f9bac7 b9d9ee f8c3d1 bfe4f6 dff1fb ffffff',
    '..................0/................00l00/...............0qqlll0/.......00...000nhqlllb0.00/....000kd0.0nnnnhhhibbb0kd0/...0mkkkdd00onnnhhhhhmkkkdd0/...0mkkkdddooteeehh99mkkkddd0/..0mmtcccddooeeeee999mtcccdd50/..0mmcccc5oooeeeee999mcccc5550/.0ggccccccjjjeeeee9999ccccc550/.0gggcccccjjjeeeee6669ccccc5550/..0ggcccc22jjeeeee6666cccc22250/..0g88ccc22jjaae7766688ccc2220/..088884422jaaa777666888442220/...08844442aaaa77776088444420/....084444200aa77777008444420/.....044000..0077000..044000/......000.....0110.....00/.......0r0.....0r0....0r0/........0t0....0t0...0t0/.........00....0t0...00/.........0r0...0r0..0r0/..........0t0..0t0.0t0/...........00000t0000/.........00ssss0rpppp00/........0ssssss33pppppp0/.......0sssss33ff33ppppp0/.......0sssss3ftff3ppppp0/.......0sssss3ffff3ppppp0/........0sss033ff330ppp0/.........000.0p33p0.000/..............0000'],
  Poison: ['38185c 5a3c7f 5c2598 6f4b9a 76449d 9a58c8 a064dc a872e0 be95e8 e070f0 c6a3eb ccace4 cbaaec e7d8f6 ffffff',
    '...000......00000000......000/..0aaa0....0eeeedddc0....07770/..0aaa0...0eeeeddddcc0...07770/..0aaa00.0eeeedddddccc0.007770/..0aaaaa0eeeeedddddcccc0777770/.0aaaaaaaeeeeddddddcccc77777770/.0aaaaaa7eeedddddddcccc87777770/..0aa0a77d1111dddd1111c8870770/...00.007d1991dddd1991c800.00/........0d1111dddd1111c0/.........01111dddd11110/.........0dddddddddccc0/..........0dddd11dccc0/.........008ddddddcc700/....0...0888ddddddcc7770...0/...0a0008888ddddddcc777700070/..0aaa888888d3d33d3c7777777770/.0aaaa888800d3d33d3c00777777770/..0aaaa800..00000000..00777770/..0aaaaa0..............0777770/.0aaaaaa0..............07777770/.0aaaaaa0..............07777770/..0aa000..000000000000..000770/...00....0bbbb522555440....00/........0bbbb22662254440/........0bbbb26e66254440/........0bbbb26666244440/.........0bbb2266224440/.........05bb5522554450/.........05005000005050/..........0..0.....0.0'],
  Ground: ['5a3018 b2362d 4c9643 a5592b d8402c bf6038 58b848 48b060 408abd df6252 e8743a c5a33a 76c569 4aa8e0 ec8d5d f4a05e f0c83c b8ac9b 6bb8e6 d0bc90 eca096 f3d25f acdca4 d8c8a0 f4ba9c a4d4f0 f8e49e f6e8c4 f4ecd4 faf4e2 ffffff',
    '...........0........0/..........0s0......0s0/..........0s00000000sj0/..........0sppiiid8ssj0/.........0ssni7777dssj0/........0pssni77777ssjj0/.......0ppssnn77777ssjj80/.......0psspiiiiiddddjj80/......0ppppiiiiiiddddd8880/.....0mmmmmcccccc6666622220/.....0mmmmmccccccc666622220/.....0mmmumccccccc666662220/....0qqquuulllllllgggggbbbb0/....0qqqqullllllllgggggbbbb0/....0qqqqqllllllllgggggbbbb0/...0qqqqqqllllllllgggggbbbbb0/...0kkkkkk9999999944444111110/...0kkkkkk9999999944444111110/...0kkkkkk9999999944444111110/...0ooooooeeeeeeeeaaaaa555550/....0oooooeeeeeeeeaaaaa55550/.....0oooooeeeeeeeaaaa55550/......0ooooeeeeeeaaaaa5550/.......000ttttr33rrrhh000/........0tttt33ff33rhhh0/........0tttt3fuff3rhhh0/........0tttt3ffff3hhhh0/.........0ttt33ff33hhh0/..........0ttrr33rrhh0/...........0000000000'],
  Rock: ['54382a 764935 8a6250 8a6450 926852 c85840 956f5c a57b61 a1806e 58a890 b58867 b88c6c be8e6a b38f76 b89177 bb967d e88868 c59e7f c8a489 c6a691 d4ae8c b7aeaf d4b59c d4b8a4 a8dcc8 dcc5b4 dec6b2 e6c8a8 e4d0c0 f0d8bc f4ece0 fff4e4 faf6f0 ffffff',
    '...............00/.............00g500/...........00gg555500/.........00gggg55555500/.......00gggggoo995555500/.....00gggggooo999995555500/....0gggggooooo9999999555550/...0tttttttttttttttttbbbbbbb0/....0ttttttttttttttttbbbbbb0/....0ttttttttttttttttbbbbbb0/.....00vvx3ttt3rr3kkk3bbb00/......0vxxxttt3rr3kkk3bbb0/......0vvx3ttt3rr3kkk3bbb0/.......0vvvttt3rr3kkkbbb0/.......0vvv3tt3rr3kk3bbb0/.......0vvv3tt3rr3kk3bbb0/........0vv3tt3rr3kk3bb0/....00000vv3tt3rr3kk3bb00000/...0sqqq0vvvtt3rr3kkbbb0pnnn0/..0sxmmdd0vv3t3rr3k3bb0pxii770/..0smmmdd0vv3t3rr3k3bb0piii770/..0hmmm8d0vv3t3rr3k3bb0aiii670/..0hhm88xeev3t3rr3k3bxeeai6660/...0hh8jfffv3ttrrkk3bfff2a660/....0h0jffwwwwu11uuullf22a00/.....0.04wwww11cc11ulll200/........0wwww1cxcc1ulll0/........0wwww1cccc1llll0/.........0www11cc11lll0/..........0wwuu11uull0/...........0000000000'],
  Bug: ['2c4a14 235435 61893c 5e9a6a 7cb840 9ccc3c b0d663 a8cc94 badb76 b0d48c c4e08a bedca0 c9e394 e8f070 c4e4b0 d8ecc4 e6f2ce f4fbe8 ffffff',
    '....00000..............00000/...0cgccc0............05a5550/...0gcggg00..........0aaaaa50/..0gcc0cgcc0........05a550aa50/..0gc0.0cgc0........0a550.0a50/..0gcc000gcc0......0a550005a50/..0gccccc0gcc0....05a50555a550/..0cgggcc0cgc0....0a5505aaa050/...0ccc00.0gcc0..05a50.005550/....000...0gcc0..0a550...000/..........0cgc0..0a550/...........0gcc005a50/.......00000gcc00a5500000/......0hhhhhcgc00a55fffff0/......0h6hhh0gc00a50fff6f0/......0hh66hhgci8a5ff66ff0/......0hhh66hgii855f66fff0/.......0hhh66hii88f66fff0/......0eehhhh688886fff0770/......0eeeeeh08888ff777770/.....0eeeeeee00880077777770/......00e99e99088099799700/........00bdbb411444d200/........0bbbb11331142220/........0bbbb13i33142220/........0bbbb13333122220/.........0bbb1133112220/..........0bb441144220/...........0000000000'],
  Ghost: ['30204c 3c2468 44365f 83779a 817c98 8c88a4 ff5a8a 9b8abf 9c8abf ac9ad1 ad9ad2 b4b2c4 b8a0e8 c8b4f0 d0bff2 d4c4f3 dcd0f4 dfd3f6 e8dff9 ffffff',
    '...............00/............000gg000/..........00iigggghh0/.........0ijiihhhhhee0/........0ijjjihhhheeee00/........0iijiifffeeeeeee0/.......0iiiijfffffeeeeea0/.......0i1iffffffffaaa1aa0/......0iii1fffffffff11aaa0/......0hhh161ffffff161aaa0/......0hhh161ffffff161aaa0/......0hhhhffffffff88888a0/......0hhhddfffffff8888880/......0hhd1ddffff77881880/.......0dd1j1j1j1j1j11880/........0dd1111111111880/.........0d11j1j1j111780/..........0d91111117700/...........0999997700/............00ccccc0/.............0cccccc0/.............0ccccc0/.........00000cccc00000/........0bbbbbbcc4444440/.......0bbbbbbb2244444440/.......0bbbbb223322444440/.......0bbb5523j332554440/.......0bbb55233332554440/.......0bbb55223322554440/.......0bbb55552255554440/........0000000000000000'],
  Steel: ['2e3245 303c4c 53566e 61647c 6a737c 6c7589 767d93 7d869a 8c9cac 939fb1 a8b8c8 c6ced6 cbd4de cfd8e1 dce3e9 e5eaee eef1f4 ffffff',
    '...............11......11/..............1cc1....19g1/.............1cccc1.11999g1/.............1ffa71199999gg1/.............1ffa71999999ggg1/............11ffa79999999agh1/.........111eeffa79999999ahhh1/........1eeeeeffa7999999aaghg1/.......1eeeeeef33799999aaaggg1/.......1aaaaaaf33766666aaaddd1/........1aaaaaffa7666666aaddd1/.........111aaffa76666666add1/............11ffa76666666ddd1/.............1ffa71666666ddd1/.............1ffa71166666dd1/.............1ffa71.16666d1/.............1ffa71..116d1/.............1ffa71....11/.............1ffa71/.............1ffa71/.............1ffa71/.............1ffa71/..........1111ffa71111/.........1bbbb822888551/........1bbbb00440085551/........1bbbb04h44085551/........1bbbb04444055551/.........1bbb0044005551/..........1bb880088551/...........1111111111'],
  Fire: ['6a1810 9b1a26 c13029 d83428 b46130 f05828 e85858 f08030 e47168 e8857e ffc840 f5ac78 ffd060 c8b4b8 f8c098 fff6d0 f4ecec ffffff',
    '...............00/..............0550/..........0..055550..0/.........050.05aa50.050/.........055005af500550/.....0..05a50.0550.05a50..0/....050055a550ggdd055a550050/...0550.05fa00ggdd00af50.0550/...05a5005a500ggdd005a5005a50/..055a550ggd00ggdd00ggd055a550/...0af500ggd00333300ggd005fa0/...05a500ggd00333300ggd005a50/...0ggd00ggd00993300ggd00ggd0/...0ggd003333099330333300ggd0/...0ggd003330099330033300ggd0/...0ggd0.08800993300220.0ggd0/..033330.08880993302220.033330/...033380.088899332220.023330/....008880.0889933220.022200/......08880000993300002220/.......088888899332222220/........0c888c9933c222c0/........0b00bb9933bb00b0/........0beeee71177744b0/........0eeee11661174440/........0eeee16h66174440/........0eeee16666144440/.........0eee1166114440/..........0ee771177440/...........0000000000'],
  Water: ['143c78 1b2f83 3574c0 3576c3 4783ba 5570c4 3c90e8 58b0f0 80b7f0 94c2f2 9ec8f4 b1d3f6 acd8f8 c4def8 cee3f9 d8e9fa ffffff',
    '.......0000000.00.0000000/......0888eee80ff069966660/.....08eeeeeeeffff999999960/....08eeeeeeeffffff999999960/...088888888effffff9666666660/...06888888888ffff66666666620/..066888800080bff366000666620/..0668880...0bb66330...0666220/..066880....0bb66330....066220/..066880....0bb66330....066220/..066880.0000bb6633000..066220/..0668800eee0bb66330990.066220/...060008eeeebb663399990.0020/....0.0888eeeeb6639999660..0/......088888e8b66369666660/....0.08888888b66666666660..0/...0g00888008bb66636006660.0d0/...0g008880.0bb66630.06660.0d0/....0088880.0bb66630.066660.0/......0000..0bb66630..0000/.........00.0bb66630.00/.....0..0aa00bb666300660..0/....0g0.0aaabbb666336660.0d0/.....0..0acccc7117774460..0/.......0acccc115511744460/........0cccc15g55174440/........0cccc15555144440/.........0ccc1155114440/..........0cc771177440/...........0000000000'],
  Grass: ['1c4a24 1b5e35 3b7d41 3f8a43 48a848 b87828 55a66a e84858 6db96d 4888e8 dab530 e0a840 88c688 91cb91 f4cc30 f8d040 a4d4a4 f1919b 91b8f1 fae8a2 fff0a0 f4f4f8 f8f8fb ffffff',
    '............0..00..0/...........0j00jj00j0/.........0..0j0jj0j0..0/........0j000jjjjjj000e0/.........0jjjj5555eeee0/..........00j5bbb55e00/.........0jj5bbbbb55aa0/.........0jj55bbbb55aa0/..........00j55b555e00/.........0jjjj5555aeee0/.......00j000aaeeaa000e00/......0ii0.00a0ee0a00.0hh0/....00iiii04a44ee44a40hhhh00/...0iiiii99944444444hhhhh7770/...0iiikk999444mm444hhhkk7770/...0iiikk9994mmmmml4hhhkk7770/....0iikk99cmmmmmlll4hhkk770/....0999999cmmmfflll47777770/....0999999cmmmfflll47777770/.....09449444llllll43373370/......0008448llllll8338000/........0d4d4dlllld3d3d0/.........0gggg411444220/........0gggg11661142220/........0gggg16n66142220/........0gggg16666122220/.........0ggg1166112220/..........0gg441144220/...........0000000000'],
  Electric: ['6a5010 a87808 b88810 aa9226 d89000 b4942a ffc800 f0c020 f0c828 bcb089 c0b58b d2c695 fae258 ddd19b ffe880 f8e494 f6ecb7 f6edbb f7eec0 f8f0c6 f9f2d0 faf4d5 faf6db ffffff',
    '.............0000000/...........00kkkkkkg0/..........0mmkkkkkkgg0/.........0mmmkkkkkgggg0/........0mmmmmkkk6ggggg0/.......0lmnnhhhh64gggggg0/......0llnnnhhh664hgbbbbb0/......0lllnhhh464hhhbbbbb0/......0llllhh466444hbbbbb0/......0lllih466666664bbbb0/......0liii444446664999bb0/......0iiiiihhh46649999990/......0iiiiidh4664a9999990/.......0iiiddd464aa999990/........0iiddd44aaaa9990/........0idjj44jjjjjj990/.........0djj4jjjjjjja0/..........00jjjjjjjj00/...........0jjjjjjjj0/............0ee77720/............01111110/............0ee77720/............01111110/..........000ee7772000/.........0ffff833888550/........0ffff33cc3385550/........0ffff3cncc385550/........0ffff3cccc355550/.........0fff33cc335550/..........0ff883388550/...........0000000000'],
  Psychic: ['5c1c58 7c1c78 67258e b23f89 bf4390 c64594 a56e95 b478a0 af58c7 e34ea5 ac64d0 ec71b9 ed76bb e898d0 f29bcd f0a0cc d9a0e8 f3a5d2 f5b6db eccff3 f8d0e6 f2dff7 ffffff',
    '..........0....00....0/.........0j0..0gg0..0g0/.........0j0..0gg0..0g0/.....0...0j0..0gg0..0g0...0/....0j0..0jj000gg000gg0..0g0/.....0j000jjgggg8888gg000g0/.....0jjgggggggg88888888gg0/......0ggggggihhhbl8888880/.....0gggglliihhhbbbll88880/....0gggglllimmccbbbbll88880/...0ggglllleimc11c555llll8880/..0gggllllleec1111555lllll8880/..0888llllleec1111355lllll8880/...0888lllle99c113333llll8880/....08888ll999944333lll88880/.....08888ll99944433ll88880/......0888888l444438888880/.......088888888888888880/........0000888888880000/............000dd000/..............0dd0/..........00000dd00000/.........0kkkkf22fff770/........0kkkk22aa22f7770/........0k6662amaa266660/........0kkkk2aaaa277770/.........0kkk22aa227770/..........0kkff22ff770/...........0000000000'],
  Ice: ['1e3483 1c5078 4888a8 5876c4 4990bc 4d9bc8 54addc 7bbad7 60c8e8 6ecdea 7dc8ed 83caee 89d6ee 8cd8f4 a1d7f2 a4e0f2 b3dff5 bfe9f6 d1effb ffffff',
    '...............11/.............11ij11/............1i1ii1i1/.........11.1iiiiii1.11/......1.1ii1.1iiii1.1dd1.1/.....1i11ii1..1ii1..1dd11d1/......1jiii1.11ii11.1dddd1/.......1iiii1geeee61dddd1/......1iiiiiigjee66dddddd1/......1i111iggaaa666d111d1/.......1...1gaaaaa661...1/.......1...1bbaaa4441...1/......1i111ibbaaa444711171/......1iiiiiib555447777771/.......1iiii1b55554177771/......1iiii1.117711.177771/.....1ij1ii1..1771..1771171/......111ii1.177771.1771.1/.........11.17777771.11/............17177171/.............11dd11/..............1dd1/..............1dd1/.........111111dd1111111/........1hhhfff00ccc99921/........1hhhf003300c99921/........1hhhf03j330c99921/........1hhhf033330c99921/........1hhhf003300c99921/.........111188008811111/.............111111'],
  Dragon: ['1c1c3c 2f3465 792038 38447c 8e3741 923841 a8283c 237d9d d83040 c04848 de4f5d 747ca3 e05966 cd6d6d 888fb0 9ca2be 5ecae2 88a0e8 ec98a0 e0a4a4 50f0ff c3c7d8 c8f8ff ffffff',
    '.........0............0/..00....0b00........00b0....00/.0ai00...0bb00.00.00bb0...00c80/..0aii0...0bbb0f30bbb0...0cc80/..0a2ii0...0bfff333b0...0cc280/..0aa2ii0..0ffff33330..0cc2880/..0aaa2ii0.0ffff33330.0cc28880/..0aaaa2ii0fkmff33mk30cc288880/..0aaaaa22iffkf333k33c22888880/..08aaaaa220ff3333330228888860/..08888aaaa2333113332888866660/...088888aaa23311332888666660/...08888888aa3311338866666660/...08888888883l11l36666666660/...0888888888e111136666666660/....088888888ee3333666666660/....088888888ee3333666666660/.....08888888eehh3366666660/......088888eee33336666600/.......00880eeehh3330660/.........000eee33333000/.........000eeehh333000/........0jj0ddd339990440/........0jj0ddd339990440/........0jjjddd779995440/........0jjjj77gg7795550/........0jjjj7gngg795550/........0jjjj7gggg755550/.........0jjj77gg775550/..........0jj997799550/...........0000000000'],
  Dark: ['241420 231a30 342034 7d2652 9f2c41 5e5864 67378a a83060 ac3a68 d83848 da4251 b08b36 8848b0 8a7c8c 8e51b4 928ca0 e86878 f0c038 cb83a0 f1c342 b070d8 a7a2b5 e88891 b891d0 c0bccc f6d988 fff0a0 e0dee6 fff4f4 ffffff',
    '...............00/.........0....0m90/........0i00..0m90...0/.........0i7000m90000c0/.........0i77222222nnc0/..........0i22kkkk22c0....0/......000022ggkkkk99220000j0/.....0m9992ggggkk99992jjjb0/......00m2ggggg22999992bb0/........02222222222222200/......00022qq222222qq2200/....00ccc22qqq2222qqq22aa00/...0nnnnn272q222222q2c244440/....000002777222222ccc20000/........0h7sss2222sssc80/........0h22s2ssss2s2280/.......0hpp02ss22ss203380/........0000422ss220.00380/...........044add6e0...00/...........04a0dd060/...........0400dd00.0/.......0..0ra00dd0.0l0..0/......0r0.0r0.0dd0.0l0.0l0/.......0r00rr00dd00ll00l0/.......0rrrrrro11oooffll0/........0rrrr115511offf0/........0rrrr15t551offf0/........0rrrr155551ffff0/.........0rrr115511fff0/..........0rroo11ooff0/...........0000000000'],
  Fairy: ['6c1c58 ae3886 a54483 ba78a3 e848a8 eb5eb2 ee76be dd8fbd c8a0d0 f488c4 f191cb d8b4dc f8a0d0 dcbce0 f5add8 e8cce8 fbc6e3 ecd4ec fcd0e8 f6e4f4 ffffff',
    '...000....................000/..0kkk0..................0jjj0/..0kkk0..................0jjj0/..0kkkk0.00000....00000.0jjjj0/...0kkkk0eeee40..0455550jjjj0/..000kkkeekee44004455554jjj000/.0jjjjkeekkkee44445555444jhhhh0/..0jjjeeeekeee4aa455554444hhh0/..0jjjj66eee44aaaa4455411hhhh0/...00jj66644444aa44444111hh00/....00j66664444aa44441111h00/...0fff666644444444441111ddd0/...0fff666664444444411111ddd0/....0fff6666444444441111ddd0/.....00ff66664444441111dd00/......0bbb6664444441118880/......0bbbb664444441188880/......0bbbbb66444411888880/.......000000644441000000/.............064410/..............0440/........00.....00.....00/.......0gg000000000000770/......0ggggiiic22ccc377770/......0gggggg2299227777770/......0gggggg29k9927777770/......0gggggg2999927777770/.......0ggggi229922377770/........000iicc22cc33000/...........0000000000'],
};
const JEWEL_KEYS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const JEWEL_W = 32;
const JEWEL_SINK = 3; // how many pixels of the jewel's band sit below the top of the head
// Colors here are 32-bit numbers: alpha, blue, green, red. Fully transparent is 0.
const rgbNum = (r, g, b) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
const jewelCache = {};
function teraJewel(type) {
  if (!jewelCache[type]) {
    const [colors, art] = TERA_JEWEL_ART[type];
    const pal = colors.split(' ').map((h) => rgbNum(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4), 16)));
    const rows = art.split('/'), px = new Uint32Array(JEWEL_W * rows.length);
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') px[y * JEWEL_W + x] = pal[JEWEL_KEYS.indexOf(ch)]; }));
    jewelCache[type] = { h: rows.length, px };
  }
  return jewelCache[type];
}

// ---------- Where each head is ----------
// The top of the head (x, y) in the first frame, for sprites where the automatic guess is off.
// Two more numbers give the middle of the face, for one whose wings would confuse the following,
// and a fifth how far the head can move in one frame, if that is more than 5 pixels. A sixth gives
// [dx, dy] from the first frame for the frames in which the head can't be followed.
const HEAD_BACK = {
  1: [28, 13], 2: [44, 23], 3: [76, 23], 4: [33, 6], 5: [50, 5], 6: [87, 24, 90, 30], 8: [37, 13], 10: [22, 4], 12: [34, 13],
  15: [33, 27, 33, 42], 17: [51, 36], 18: [56, 3], 19: [42, 15], 20: [46, 5], 22: [37, 20], 24: [36, 7], 25: [29, 14],
  26: [31, 20], 27: [33, 3], 28: [38, 9], 29: [20, 5], 30: [42, 8], 31: [62, 10], 32: [25, 13], 33: [37, 20],
  34: [68, 14], 36: [29, 4], 38: [24, 7], 39: [24, 13], 40: [25, 33, 25, 43, 18], 41: [43, 17], 42: [47, 29], 43: [20, 20, 20, 36, 13],
  45: [28, 3], 46: [23, 6], 48: [21, 13], 49: [48, 20], 53: [64, 5], 56: [31, 23], 57: [31, 6], 61: [36, 13],
  62: [30, 4], 63: [38, 13], 64: [42, 13], 65: [40, 11], 67: [30, 18, 31, 22], 68: [33, 13], 71: [41, 6], 74: [25, 28, 25, 37, 13],
  77: [47, 4], 78: [65, 11], 79: [55, 25], 81: [16, 12], 82: [30, 13], 83: [24, 5], 84: [47, 7], 87: [51, 28],
  91: [42, 21], 92: [37, 20], 93: [40, 13], 94: [35, 15], 95: [81, 26], 96: [25, 7], 97: [35, 9], 98: [25, 17],
  99: [38, 29], 102: [23, 15, 23, 24, 13], 103: [39, 12], 105: [41, 11], 106: [19, 23], 110: [48, 15], 111: [60, 21],
  112: [61, 10], 118: [44, 11], 119: [70, 3], 122: [25, 7], 123: [38, 20], 109: [38, 19], 125: [35, 15], 126: [35, 7],
  127: [31, 19], 128: [61, 15], 129: [42, 16], 130: [84, 20], 131: [55, 9], 133: [32, 16], 135: [39, 9],
  136: [64, 17], 141: [26, 5], 143: [38, 12], 144: [32, 30], 145: [41, 18], 146: [66, 15],
  147: [24, 9], 148: [37, 15], 149: [58, 9], 150: [64, 8], 151: [44, 25],
  // Johto
  152: [28, 26], 153: [35, 26], 154: [40, 10], 155: [37, 10], 156: [50, 21], 157: [49, 11], 159: [28, 13], 160: [58, 16], 161: [20, 14],
  162: [45, 12], 163: [26, 24], 164: [23, 11], 168: [27, 18], 169: [50, 26, 50, 36], 170: [31, 26], 171: [45, 20], 172: [27, 28],
  176: [27, 25, 26, 32, 13], 177: [25, 12], 179: [26, 5], 180: [25, 5], 182: [22, 21], 183: [33, 7], 184: [36, 20], 185: [24, 14], 186: [29, 36, 29, 43, 13],
  187: [36, 47], 189: [33, 33], 190: [16, 7], 191: [18, 20], 193: [47, 10, 48, 20], 196: [49, 20], 197: [39, 15], 198: [19, 8],
  199: [26, 5], 200: [25, 26], 203: [53, 16], 204: [19, 12], 207: [43, 17], 208: [66, 3, 66, 10, 13], 209: [21, 6], 210: [22, 12], 212: [27, 9],
  214: [31, 31], 215: [27, 9], 216: [14, 5], 218: [17, 9], 219: [36, 18], 222: [30, 17], 223: [46, 12], 225: [28, 12], 226: [58, 24],
  227: [58, 14], 228: [29, 6], 230: [35, 22], 232: [42, 4], 234: [46, 29], 236: [18, 7], 237: [38, 37, 38, 36], 238: [15, 14], 239: [22, 16],
  242: [25, 8], 243: [61, 12], 245: [62, 19], 247: [27, 14], 250: [67, 28, 66, 34, 13], 251: [18, 30],
  158: [26, 25, 26, 32, 18], 174: [30, 26, 30, 33, 13], 240: [16, 19, 16, 26, 13],
  // Hoenn
  262: [57, 8], 263: [45, 8], 264: [66, 14], 267: [55, 20], 269: [40, 14], 274: [23, 11], 278: [32, 13], 284: [30, 32], 289: [18, 8],
  291: [23, 13], 293: [17, 11], 294: [22, 15], 296: [26, 11], 297: [36, 13], 300: [35, 18], 301: [40, 13], 303: [18, 15], 311: [23, 18],
  312: [22, 22], 313: [22, 14], 319: [48, 21], 321: [75, 2], 323: [68, 19], 324: [57, 19], 326: [33, 6], 327: [20, 17], 329: [38, 38],
  333: [35, 13], 334: [35, 15], 335: [42, 13], 339: [35, 13], 340: [52, 18], 345: [22, 14], 346: [29, 15], 350: [63, 9], 356: [45, 8],
  357: [72, 8], 362: [32, 5], 368: [88, 19], 369: [36, 6], 376: [42, 16], 377: [39, 6], 380: [72, 20, 72, 28, 13], 384: [68, 27],
  // these move fast: the part around the face is followed in bigger steps
  253: [46, 22, 47, 27, 13], 272: [37, 8, 37, 16, 13], 281: [17, 12, 17, 20, 13], 285: [24, 15, 24, 23, 13], 288: [40, 14, 40, 22, 13], 308: [19, 12, 19, 20, 13],
  325: [13, 14, 13, 22, 13], 381: [70, 18, 70, 26, 13],
  58: [44, 15, 44, 25, 13], 70: [36, 8], 229: [63, 8], 260: [47, 15], 292: [20, 9], 298: [32, 28], 316: [18, 18], 330: [49, 15, 36, 19], '351-rainy': [23, 17], '201-n': [16, 11], '386-speed': [47, 5], 117: [47, 15],
  // the head jumps or goes behind a wing
  142: [70, 26, 72, 34, 13, { 11: [-1, -5], 12: [-1, -4], 13: [-1, -7], 14: [-1, -7], 15: [-1, -11], 16: [-1, -11], 17: [-1, -11] }],
  249: [50, 28, 52, 29, 13, { 5: [-26, 10], 6: [-26, 10], 35: [-26, 10], 36: [-26, 10], 65: [-26, 10], 66: [-26, 10], 93: [-16, 1], 94: [-16, 1], 95: [-26, 3], 96: [-26, 3], 97: [-15, -2], 98: [-15, -2], 99: [-4, -6], 100: [-4, -6], 101: [4, -9], 102: [4, -9] }],
  // Sinnoh
  387: [27, 11], 388: [48, 27], 389: [74, 53], 392: [58, 21], 394: [25, 8], 401: [21, 10], 402: [32, 14], 403: [34, 8], 404: [43, 5], 406: [12, 17, 12, 17, 13], 411: [44, 8], 412: [33, 18, 33, 18, 13],
  413: [29, 19], 414: [40, 15], 415: [28, 15], 416: [35, 13], 417: [44, 26], 418: [30, 7], 420: [22, 15], 423: [34, 11], 424: [44, 31], 427: [20, 28], 431: [47, 22], 432: [40, 17],
  433: [21, 40], 434: [42, 25], 435: [60, 31], 440: [14, 19], 441: [34, 21], 442: [30, 13], 451: [41, 14], 452: [47, 13], 453: [19, 9, 19, 9, 13], 456: [48, 16], 457: [50, 34], 458: [35, 27],
  460: [49, 18], 464: [64, 5], 466: [48, 20, 48, 20, 13], 468: [50, 14], 469: [64, 26, 64, 26, 13], 470: [52, 23], 471: [42, 15], 472: [36, 23], 476: [33, 6, 33, 6, 13], 483: [64, 10], 485: [56, 5], 487: [51, 13],
  490: [40, 13], 491: [42, 20], '412-sandy': [36, 18], '412-trash': [33, 18], '413-sandy': [27, 19, 27, 19, 13], '413-trash': [26, 19], '422-east': [22, 3], '423-east': [34, 12],
  // Sinnoh's Mega forms and other forms
  10058: [60, 13], 10060: [52, 26, 54, 50], 10308: [68, 58, 74, 66, 13], 10312: [70, 46, 62, 60, 13], '479-heat': [25, 37, 25, 37, 13], '479-fan': [42, 21], '483-origin': [76, 14, 82, 24, 13], '484-origin': [78, 9, 82, 20, 13], '487-origin': [58, 18, 55, 45, 13], '479-wash': [43, 18, 43, 18, 13], '479-mow': [33, 6, 33, 6, 13], '479-frost': [51, 20, 51, 20, 13],
};
const HEAD_FRONT = {
  '386-speed': [38, 5],
  1: [11, 12], 2: [20, 28], 3: [29, 33], 5: [17, 4], 6: [15, 38, 14, 49], 8: [21, 11], 9: [25, 5], 10: [15, 5], 12: [32, 18],
  15: [38, 28], 17: [35, 46], 19: [13, 17], 20: [19, 9], 22: [25, 20], 25: [18, 9], 26: [45, 19], 27: [12, 3],
  28: [23, 13], 29: [14, 6], 30: [17, 15], 31: [33, 6], 32: [15, 17], 33: [16, 25], 34: [27, 11], 36: [24, 5],
  38: [50, 10], 40: [21, 32, 21, 44, 18], 41: [13, 22], 42: [51, 30], 43: [20, 17, 17, 36, 13], 45: [28, 2], 46: [19, 9], 48: [20, 12],
  49: [59, 36], 52: [17, 20, 17, 30, 13], 53: [20, 5], 56: [28, 23], 57: [35, 11], 58: [15, 14, 14, 22, 13], 61: [34, 11], 62: [41, 4],
  63: [33, 13], 64: [33, 10], 65: [45, 11], 67: [31, 17], 68: [28, 12], 70: [30, 7], 76: [37, 20], 78: [12, 10],
  79: [19, 29], 80: [16, 4], 81: [16, 11], 82: [35, 11], 83: [18, 4], 85: [34, 9], 87: [26, 21], 89: [48, 22, 46, 30],
  91: [33, 14], 92: [30, 14], 93: [32, 8], 94: [36, 16], 95: [16, 22], 97: [30, 8], 98: [28, 14], 99: [38, 24],
  103: [39, 8], 105: [36, 11], 106: [49, 26], 110: [33, 31], 111: [20, 13], 112: [31, 12], 115: [29, 2],
  118: [27, 13], 119: [26, 16], 122: [28, 5], 123: [14, 23], 125: [33, 17], 126: [31, 11], 127: [39, 21],
  128: [16, 20], 130: [22, 38], 131: [15, 6], 133: [14, 14], 134: [23, 8], 135: [11, 13], 136: [12, 21],
  141: [32, 5], 142: [34, 36, 34, 42, 13], 143: [37, 14], 144: [29, 27], 145: [37, 11], 146: [39, 49], 147: [17, 10],
  148: [28, 14], 149: [23, 12], 150: [28, 8], 151: [16, 19],
  // Johto
  152: [11, 22], 153: [21, 27], 154: [18, 8], 155: [9, 9], 156: [13, 26], 157: [17, 13], 159: [19, 13], 160: [26, 14], 161: [28, 15],
  162: [31, 11], 163: [24, 20], 164: [20, 10], 165: [18, 14], 168: [24, 32], 169: [48, 27, 48, 36], 170: [33, 25], 171: [27, 20],
  172: [24, 27], 176: [11, 24, 11, 32, 13], 179: [15, 10], 181: [20, 8], 182: [18, 20], 183: [18, 7], 184: [34, 21], 185: [41, 15], 186: [25, 31, 25, 38, 13], 187: [24, 46],
  189: [33, 31], 190: [19, 4], 191: [9, 20], 193: [36, 14, 36, 22], 196: [13, 24], 197: [12, 15], 198: [21, 7], 200: [22, 10],
  203: [10, 15], 204: [17, 10, 17, 17, 13], 206: [13, 19], 207: [42, 18], 208: [36, 11], 209: [19, 6], 210: [24, 12], 212: [35, 4], 214: [29, 29],
  215: [33, 8], 216: [15, 6], 218: [12, 8], 219: [13, 17], 222: [20, 18], 223: [16, 9], 224: [28, 6], 225: [22, 12], 226: [30, 30],
  227: [12, 23], 228: [16, 4], 230: [20, 23], 232: [38, 6], 234: [22, 27], 236: [21, 6], 237: [43, 36, 43, 34], 239: [24, 16], 242: [26, 6],
  243: [23, 8], 244: [46, 4], 245: [14, 20], 247: [22, 14], 248: [23, 8], 249: [50, 48, 49, 60], 250: [25, 50, 27, 60], 251: [20, 29],
  158: [16, 23, 16, 30, 18], 174: [27, 22, 27, 29, 13], 240: [12, 17, 12, 24, 13], 246: [16, 16, 16, 23, 13],
  // Hoenn
  262: [18, 8], 263: [12, 10], 264: [14, 15], 267: [29, 19], 274: [21, 11], 275: [40, 8], 278: [30, 15], 284: [31, 32], 287: [15, 15],
  289: [58, 9], 291: [18, 16], 292: [16, 14], 293: [22, 15], 294: [29, 16], 297: [39, 11], 301: [25, 13], 302: [22, 11], 303: [60, 15],
  311: [15, 22], 312: [20, 21], 319: [18, 34], 321: [24, 26], 324: [12, 20], 326: [28, 9], 327: [20, 14], 329: [18, 44], 333: [33, 12],
  334: [26, 13], 335: [24, 15], 339: [13, 14], 340: [25, 27], 341: [27, 11], 346: [24, 15], 348: [33, 3], 350: [31, 6], 357: [22, 2],
  359: [23, 14], 362: [28, 5], 367: [20, 25], 368: [24, 17], 369: [16, 18], 373: [18, 16], 376: [42, 15], 377: [37, 8], 382: [36, 31],
  384: [33, 30],
  // these move fast: the part around the face is followed in bigger steps
  253: [23, 19, 22, 24, 13], 272: [48, 9, 48, 17, 13], 281: [16, 11, 16, 19, 13], 285: [24, 17, 24, 25, 13], 288: [27, 13, 27, 21, 13], 308: [19, 12, 19, 20, 13],
  310: [22, 8, 22, 16, 13], 380: [32, 14, 32, 22, 13], 381: [29, 18, 29, 26, 13],
  74: [31, 21, 30, 29, 13], 255: [15, 15], 260: [27, 15], 298: [14, 25], 300: [16, 17], 313: [27, 11], 316: [16, 20], 323: [14, 21], 330: [26, 16], 345: [30, 14], '351-rainy': [29, 17], '201-n': [16, 15],
  // Sinnoh
  387: [9, 12], 388: [13, 33], 389: [22, 53], 392: [18, 22], 394: [28, 9], 399: [14, 14], 401: [21, 10], 402: [36, 14], 403: [18, 8], 404: [24, 4], 406: [14, 17, 14, 17, 13], 412: [22, 18],
  413: [23, 19], 414: [38, 13], 415: [25, 16], 416: [31, 13], 417: [13, 28], 418: [15, 6], 420: [11, 14], 423: [13, 12], 424: [41, 32], 427: [20, 33], 431: [19, 27], 432: [36, 17],
  433: [13, 35], 434: [11, 27], 435: [18, 29], 440: [15, 19], 441: [17, 14], 442: [36, 14], 444: [24, 3], 451: [21, 25], 452: [47, 12], 453: [18, 9, 18, 9, 13], 456: [24, 24], 457: [20, 28],
  458: [25, 31], 460: [43, 15], 466: [47, 19, 47, 19, 13], 468: [27, 16], 469: [39, 54, 39, 54, 13], 470: [13, 23], 471: [25, 16], 472: [41, 22], 474: [15, 12], 476: [31, 21, 31, 21, 13], 483: [18, 8], 484: [15, 11],
  485: [36, 5], 487: [46, 14], 490: [16, 19], 491: [48, 13, 48, 13, 13], '412-sandy': [24, 18], '412-trash': [27, 18], '413-sandy': [25, 19], '413-trash': [25, 19], '423-east': [14, 13],
  // Sinnoh's Mega forms and other forms
  10060: [42, 18, 38, 50, 13], 10285: [32, 9], 10308: [70, 42, 64, 63, 13], 10312: [60, 34, 75, 58, 13], '479-heat': [24, 37, 24, 37, 13], '479-fan': [49, 22], '487-origin': [25, 28, 25, 45, 13], '492-sky': [22, 17], '479-wash': [47, 21, 47, 21, 13], '479-mow': [41, 13, 41, 13, 13], '479-frost': [51, 20, 51, 20, 13],
};
// The guess: the highest part of the body that is at least 7 pixels wide (so ears, horns and
// antennae don't count).
function guessHead(px, w, h) {
  for (let y = 0; y < h; y++) {
    let run = 0, best = 0, end = 0;
    for (let x = 0; x <= w; x++) {
      if (x < w && px[y * w + x]) { run++; if (run > best) { best = run; end = x; } } else run = 0;
    }
    if (best >= 7) return [Math.round(end - best / 2), y];
  }
  return [w >> 1, 0];
}

// ---------- GIF reading ----------
function decodeGif(b) {
  let p = 6;
  const u16 = () => { p += 2; return b[p - 2] | (b[p - 1] << 8); };
  const table = (n) => { const t = []; for (let i = 0; i < n; i++, p += 3) t.push(rgbNum(b[p], b[p + 1], b[p + 2])); return t; };
  const w = u16(), h = u16(), flags = b[p]; p += 3;
  const globalPal = flags & 128 ? table(2 << (flags & 7)) : null;
  const frames = [], canvas = new Uint32Array(w * h);
  let clear = -1, delay = 10, dispose = 0;
  while (p < b.length) {
    const kind = b[p++];
    if (kind === 0x3b) break;
    if (kind === 0x21) {
      if (b[p++] === 0xf9) {
        const f = b[p + 1];
        delay = b[p + 2] | (b[p + 3] << 8); dispose = (f >> 2) & 7; clear = f & 1 ? b[p + 4] : -1;
      }
      while (b[p]) p += b[p] + 1;
      p++;
      continue;
    }
    if (kind !== 0x2c) { if (frames.length) break; throw new Error('not a GIF'); }
    const fx = u16(), fy = u16(), fw = u16(), fh = u16(), ff = b[p++];
    const pal = ff & 128 ? table(2 << (ff & 7)) : globalPal;
    const min = b[p++], data = [];
    while (b[p]) { for (let i = 1; i <= b[p]; i++) data.push(b[p + i]); p += b[p] + 1; }
    p++;
    const px = unpackLzw(data, min, fw * fh);
    const before = dispose === 3 ? canvas.slice() : null;
    const order = [];
    if (ff & 64) for (const [from, step] of [[0, 8], [4, 8], [2, 4], [1, 2]]) for (let y = from; y < fh; y += step) order.push(y);
    for (let r = 0; r < fh; r++) {
      const y = ff & 64 ? order[r] : r;
      for (let x = 0; x < fw; x++) { const c = px[r * fw + x]; if (c !== clear) canvas[(fy + y) * w + fx + x] = pal[c]; }
    }
    frames.push({ px: canvas.slice(), delay });
    if (dispose === 2) for (let y = fy; y < fy + fh; y++) canvas.fill(0, y * w + fx, y * w + fx + fw);
    else if (before) canvas.set(before);
    dispose = 0; clear = -1;
  }
  return { w, h, frames };
}
function unpackLzw(data, min, size) {
  const out = new Uint8Array(size), CLEAR = 1 << min, END = CLEAR + 1;
  const prefix = new Uint16Array(4096), suffix = new Uint8Array(4096), stack = new Uint8Array(4097);
  for (let i = 0; i < CLEAR; i++) suffix[i] = i;
  let bits = min + 1, next = END + 1, old = -1, first = 0, acc = 0, have = 0, n = 0;
  for (const byte of data) {
    acc |= byte << have; have += 8;
    while (have >= bits) {
      const code = acc & ((1 << bits) - 1);
      acc >>>= bits; have -= bits;
      if (code === CLEAR) { bits = min + 1; next = END + 1; old = -1; continue; }
      if (code === END || n >= size) return out;
      let c = code, top = 0;
      if (old < 0) { out[n++] = first = suffix[code]; old = code; continue; }
      if (code >= next) { stack[top++] = first; c = old; }
      while (c >= CLEAR) { stack[top++] = suffix[c]; c = prefix[c]; }
      first = suffix[c]; stack[top++] = first;
      while (top && n < size) out[n++] = stack[--top];
      if (next < 4096) { prefix[next] = old; suffix[next] = first; next++; if (next === 1 << bits && bits < 12) bits++; }
      old = code;
    }
  }
  return out;
}

// ---------- GIF writing ----------
function* encodeGif(w, h, frames) {
  const out = [];
  const u16 = (n) => out.push(n & 255, n >> 8);
  out.push(...[...'GIF89a'].map((c) => c.charCodeAt(0)));
  u16(w); u16(h); out.push(0x70, 0, 0);
  out.push(0x21, 0xff, 11, ...[...'NETSCAPE2.0'].map((c) => c.charCodeAt(0)), 3, 1, 0, 0, 0); // loop forever
  for (const { px, delay } of frames) {
    const { pal, idx } = framePalette(px);
    out.push(0x21, 0xf9, 4, (2 << 2) | 1); u16(delay); out.push(0, 0);
    out.push(0x2c); u16(0); u16(0); u16(w); u16(h); out.push(0x87);
    for (let i = 0; i < 256; i++) { const c = pal[i] || 0; out.push(c & 255, (c >> 8) & 255, (c >> 16) & 255); }
    packLzw(idx, out);
    yield;
  }
  out.push(0x3b);
  return new Uint8Array(out);
}
// At most 255 colors a frame, plus transparent (0). Colors past that become the closest kept one.
function framePalette(px) {
  const count = new Map();
  for (const c of px) if (c) count.set(c, (count.get(c) || 0) + 1);
  const colors = [...count.keys()].sort((a, b) => count.get(b) - count.get(a));
  const pal = [0, ...colors.slice(0, 255)], at = new Map(pal.map((c, i) => [c, i]));
  for (const c of colors.slice(255)) {
    let best = 1, bestD = Infinity;
    for (let i = 1; i < pal.length; i++) { const d = colorGap(c, pal[i]); if (d < bestD) { bestD = d; best = i; } }
    at.set(c, best);
  }
  return { pal, idx: Uint8Array.from(px, (c) => (c ? at.get(c) : 0)) };
}
function colorGap(a, b) {
  return Math.abs((a & 255) - (b & 255)) + Math.abs(((a >> 8) & 255) - ((b >> 8) & 255)) + Math.abs(((a >> 16) & 255) - ((b >> 16) & 255));
}
function packLzw(idx, out) {
  const CLEAR = 256, END = 257, block = [];
  let bits = 9, next = 258, dict = new Map(), acc = 0, have = 0;
  const flush = () => { if (block.length) out.push(block.length, ...block.splice(0)); };
  const put = (code) => {
    acc |= code << have; have += bits;
    while (have >= 8) { block.push(acc & 255); acc >>>= 8; have -= 8; if (block.length === 255) flush(); }
  };
  out.push(8);
  put(CLEAR);
  let cur = idx[0];
  for (let i = 1; i < idx.length; i++) {
    const key = (cur << 8) | idx[i], hit = dict.get(key);
    if (hit !== undefined) { cur = hit; continue; }
    put(cur);
    if (next === 4096) { put(CLEAR); bits = 9; next = 258; dict = new Map(); }
    else { if (next === 1 << bits) bits++; dict.set(key, next++); }
    cur = idx[i];
  }
  put(cur); put(END);
  if (have) block.push(acc & 255);
  flush();
  out.push(0);
}

// ---------- Crystal ----------
// The facets: a repeating 32x32 pattern of small triangles, each lighter or darker than the body.
// Values run from -1 (dark) to 1 (bright); 2 is an edge between facets.
const FACET = 32;
const facetMap = (() => {
  let q = 11;
  const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const n = 4, cell = FACET / n, pts = [];
  for (let y = 0; y <= n; y++) {
    pts[y] = [];
    for (let x = 0; x <= n; x++) pts[y][x] = [x * cell + (x % n ? (rnd() - 0.5) * cell * 0.8 : 0), y * cell + (y % n ? (rnd() - 0.5) * cell * 0.8 : 0)];
  }
  const tris = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const a = pts[y][x], b = pts[y][x + 1], c = pts[y + 1][x + 1], d = pts[y + 1][x];
      for (const t of rnd() > 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) tris.push({ t, v: rnd() });
    }
  }
  const side = (p, a, b) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  const map = new Float32Array(FACET * FACET);
  for (let y = 0; y < FACET; y++) {
    for (let x = 0; x < FACET; x++) {
      const p = [x + 0.5, y + 0.5];
      const f = tris.find(({ t }) => side(p, t[0], t[1]) >= 0 && side(p, t[1], t[2]) >= 0 && side(p, t[2], t[0]) >= 0) || tris[0];
      const v = Math.round(f.v * 7) / 7;
      map[y * FACET + x] = v > 0.86 ? 0.58 : v > 0.5 ? (v - 0.5) * 0.6 : (v - 0.5) * 0.44;
    }
  }
  return map;
})();
// One pixel as crystal: stronger color, a hint of the Tera type, then the facet's light or shade.
function crystalColor(c, tint, facet) {
  const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
  const grey = 0.3 * r + 0.59 * g + 0.11 * b;
  const dark = grey < 38; // outlines stay dark, so the shape stays clear
  const part = (v, t) => {
    let x = grey + (v - grey) * 1.35;
    x += (t * (0.35 + grey / 255) - x) * 0.18;
    x += ((facet > 0 ? 255 : 0) - x) * Math.abs(facet) * (dark ? 0.25 : 1);
    return Math.max(0, Math.min(248, Math.round(x / 8) * 8));
  };
  return rgbNum(part(r, tint[0]), part(g, tint[1]), part(b, tint[2]));
}

// ---------- Following the head ----------
// Finds how far the head has moved in each frame, by looking for the first frame's head nearby.
function* trackHead(frames, w, h, [hx, hy, fx, fy, reach = 5, known = {}]) {
  // The part to look for: around the face when it is given, otherwise just below the top of the head.
  const [x0, x1, y0, y1] = fx ? [fx - 8, fx + 8, fy - 8, fy + 8] : [hx - 10, hx + 10, hy - 1, hy + 14];
  const base = frames[0].px, spots = [], moves = [[0, 0]];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < w && y < h) spots.push([x, y, base[y * w + x]]);
  for (let i = 1; i < frames.length; i++) {
    if (known[i]) { moves.push(known[i]); continue; }
    const at = moves[i - 1], px = frames[i].px;
    let best = Infinity, spot = at;
    for (let dy = at[1] - reach; dy <= at[1] + reach; dy++) {
      for (let dx = at[0] - reach; dx <= at[0] + reach; dx++) {
        let cost = 300 * (Math.abs(dx - at[0]) + Math.abs(dy - at[1]));
        for (const [x, y, c] of spots) {
          const X = x + dx, Y = y + dy, o = X >= 0 && Y >= 0 && X < w && Y < h ? px[Y * w + X] : 0;
          if (o !== c) cost += !o || !c ? 380 : colorGap(o, c);
          if (cost >= best) break;
        }
        if (cost < best) { best = cost; spot = [dx, dy]; }
      }
    }
    moves.push(spot);
    yield;
  }
  return moves;
}

// ---------- The whole sprite ----------
// Sprites whose facets flicker too much when they are crystal (GAME_DESIGN.md §2): their crystal plays this much slower.
const CALM_CRYSTALS = { 49: 2, 'back/49': 4 / 3, 'back/94': 2, 'back/119': 2, 'back/157': 2, 'back/237': 2, 'back/247': 2,
  330: 2, 362: 2, 'back/269': 2, 'back/372': 2,
  469: 1.5, 'back/416': 2, 'back/467': 2, 'back/469': 1.5,
  10034: 2, 10281: 2, 'back/10279': 1.5, 'back/10284': 2, 'back/10305': 2 };
const crystalPace = (url) => CALM_CRYSTALS[(/(back\/)?[^/]+(?=\.gif$)/.exec(url.replace('shiny/', '')) || [])[0]] || 1;
// Turns a sprite's GIF into its Terastallized one. The picture grows upward, and equally to both
// sides, to fit the jewel, so the Pokémon itself stays where it was; `top` is how many rows were added.
// Works in small steps (it yields after each frame), so it can be spread out over time.
function* teraGif(bytes, type, head, slow = 1) {
  const { w, h, frames } = decodeGif(bytes), jewel = teraJewel(type);
  yield;
  const at = head || guessHead(frames[0].px, w, h), [hx, hy] = at;
  const moves = yield* trackHead(frames, w, h, at);
  let top = 0, side = 0;
  const spots = moves.map(([dx, dy]) => {
    const x = hx + dx - JEWEL_W / 2, y = hy + dy - jewel.h + JEWEL_SINK;
    top = Math.max(top, -y); side = Math.max(side, -x, x + JEWEL_W - w);
    return [x, y];
  });
  const W = w + side * 2, H = h + top;
  const hex = TYPE_COLORS[type], tint = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const seen = new Map(), out = [];
  for (let i = 0; i < frames.length; i++) {
    const { px, delay } = frames[i], o = new Uint32Array(W * H), [mx, my] = moves[i], [jx, jy] = spots[i];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const c = px[y * w + x];
        if (!c) continue;
        const f = facetMap[((y - my + FACET * 8) % FACET) * FACET + ((x - mx + FACET * 8) % FACET)];
        const key = c * 8 + f; // the same color on the same facet always gives the same result
        let v = seen.get(key);
        if (v === undefined) seen.set(key, v = crystalColor(c, tint, f));
        o[(y + top) * W + x + side] = v;
      }
    }
    for (let y = 0; y < jewel.h; y++) for (let x = 0; x < JEWEL_W; x++) { const c = jewel.px[y * JEWEL_W + x]; if (c) o[(y + jy + top) * W + x + jx + side] = c; }
    out.push({ px: o, delay: delay * slow });
    yield;
  }
  // jewel: where the middle of its jewel is at first, from 0 to 1 of the picture
  return { gif: yield* encodeGif(W, H, out), top, jewel: [(hx + side) / W, (hy + top + JEWEL_SINK - jewel.h / 2) / H] };
}

// Loads and builds one, giving { url, top, jewel }, or null if the sprite can't be loaded. Each is made only once.
const teraCache = new Map();
function teraSpriteUrl(url, type, head) {
  const key = type + ' ' + url;
  if (!teraCache.has(key)) {
    const made = (async () => {
      // A page opened as a file can't read its own img folder, so the original sprite is used there.
      const res = await fetch(url).catch(() => fetch(url.replace(CALM_SPRITE_BASE, REMOTE_SPRITES)));
      if (!res.ok) throw new Error('no sprite');
      const work = teraGif(new Uint8Array(await res.arrayBuffer()), type, head, crystalPace(url));
      for (;;) {
        const until = performance.now() + 10;
        let step;
        do step = work.next(); while (!step.done && performance.now() < until);
        if (step.done) return { url: URL.createObjectURL(new Blob([step.value.gif], { type: 'image/gif' })), top: step.value.top, jewel: step.value.jewel };
        await new Promise((go) => setTimeout(go));
      }
    })().catch(() => { teraCache.delete(key); return null; });
    teraCache.set(key, made);
  }
  return teraCache.get(key);
}
