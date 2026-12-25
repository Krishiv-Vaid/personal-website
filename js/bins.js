/* Draws optimal solutions from "Sorting Pairs in Bins" (hexagon:2612.07537).
   WORDS[n] lists the boundaries used, one character per exchange, in base-36-style digits.
   They were exported from winkler_proof.py in github.com/Krishiv-Vaid/winkler-pairs. */
(() => {
  'use strict';
  const WORDS = {"3":"12121","4":"1231231212","5":"123423121324321","6":"11232134543213254321432","7":"1234562345341231212435432654321","8":"1234567345621234534232165476543234546123","9":"123456782345673456452312132432154654376543287654321","10":"1234567891321457687654345678923456781234567823456754321432365465","11":"123456789a124327654389567876543564549a876897876512345678912345678234567123465","12":"123456789ab23456789a34567894567876215234356214532434235768765987654a9876543ba987654327123456","13":"123456789abc23456789ab3456789a4567895678672345341231212435432654321768765987654a9876543ba98765432cba987654321","14":"123456789abcd1232435467856765ba98765434c5abcd9a98765bca7898767bab989a123456789abc123456789ab23456789a1234567893456784567213654","15":"123456789abcde23456789abcd3456789abc456789ab56789a678978345621234534232165476543234546123879876a98765ba987654cba9876543dcba98765432edcba987654321","16":"123456789abcdef3456789abcde456789abcd56789abc6789ab789aa432135465678945763234567874563243543256978aba987cba9876dcba98765edcba987654fedcba98765431234567898abcde1234567","17":"123456789abcdefg23456789abcdef3456789abcde456789abcd56789abc6789ab789a89234567345645231213243215465437654328765432198a987ba9876cba98765dcba987654edcba9876543fedcba98765432gfedcba987654321","18":"123456789abcdefgh23456789abcdefg3456789abcdef456789abcde56789abcd6789abc9ab89a3217832435674567898453243675654321234567563454387a9ba98cba987dcba9876edcba98765fedcba987654gfedcba9876543hgfedcba98765432b123456789a","19":"123456789abcdefghi23456789abcdefgh3456789abcdefg456789abcdef56789abcde6789abcd789abc89ab9a1321457687654345678923456781234567823456754321432365465a9ba98cba987dcba9876edcba98765fedcba987654gfedcba9876543hgfedcba98765432ihgfedcba987654321","20":"123456789abcdefghij23456789abcdefghi3456789abcdefgh456789abcdefg56789abcdef6789abcde789abcd89abcba4321923456789a76543215465324367897865476567873243546542365987bacba9dcba98edcba987fedcba9876gfedcba98765hgfedcba987654ihgfedcba9876543jihgfedcba98765432b123456789a","21":"123456789abcdefghijk23456789abcdefghij3456789abcdefghi456789abcdefgh56789abcdefg6789abcdef789abcde89abcd9abcab124327654389567876543564549a876897876512345678912345678234567123465bacba9dcba98edcba987fedcba9876gfedcba98765hgfedcba987654ihgfedcba9876543jihgfedcba98765432kjihgfedcba987654321","22":"123456789abcdefghijkl1876543421536765489876534768dcbaedcba9fedcba98gfedcba987hgfedcba9876ihgfedcba98765jihgfedcba987654kjihgfedcba9876543cdefghijklb23456789abcdefghijk123456789abcdefghijkihgfedcba987654321hgfedcba98765432gfedcba9876543fedcba987654edcba98765dcba9876cba987ba98a9edcbjihgfedcbadefghijghifghefgdefedcbdc","23":"123456789abcdefghijklm23456789abcdefghijkl3456789abcdefghijk456789abcdefghij56789abcdefghi6789abcdefgh789abcdefg89abcdef9abcdeabcdbc23456789a34567894567876215234356214532434235768765987654a9876543ba987654327123456cbdcbaedcba9fedcba98gfedcba987hgfedcba9876ihgfedcba98765jihgfedcba987654kjihgfedcba9876543lkjihgfedcba98765432mlkjihgfedcba987654321","24":"123456789abcdefghijklmn23456789abcdefghijklm3456789abcdefghijkl456789abcdefghijk56789abcdefghij6789abcdefghi789abcdefgh89abcdefg9abcdefabcdedc54321b23456789abc987654321456789ab56789a6789734562435456327879a6898754345652768b743456a98dcedcbfedcbagfedcba9hgfedcba98ihgfedcba987jihgfedcba9876kjihgfedcba98765lkjihgfedcba987654mlkjihgfedcba9876543nmlkjihgfedcba98765432d123456789abc","25":"123456789abcdefghijklmno23456789abcdefghijklmn3456789abcdefghijklm456789abcdefghijkl56789abcdefghijk6789abcdefghij789abcdefghi89abcdefgh9abcdefgabcdefbcdecd23456789ab3456789a4567895678672345341231212435432654321768765987654a9876543ba98765432cba987654321dcedcbfedcbagfedcba9hgfedcba98ihgfedcba987jihgfedcba9876kjihgfedcba98765lkjihgfedcba987654mlkjihgfedcba9876543nmlkjihgfedcba98765432onmlkjihgfedcba987654321","26":"123456789abcdefghijklmnop2156789abcd6789abc987a9865437654356787654a9babc9878de654675a989aba9cd87678bcba98567654a9bfegfedhgfedcihgfedcbjihgfedcbakjihgfedcba9lkjihgfedcba98mlkjihgfedcba987nmlkjihgfedcba9876onmlkjihgfedcba98765323456789abcdefghijklmnop123456789abcdefghijklmno23456789abcdefghijklmnc123456789abmlkjihgfedcba987654321lkjihgfedcba98765432kjihgfedcba9876543jihgfedcba987654ihgfedcba98765hgfedcba9876gfedcba987fedcba98edcba9dcbaijklm","27":"123456789abcdefghijklmnopq23456789abcdefghijklmnop3456789abcdefghijklmno456789abcdefghijklmn56789abcdefghijklm6789abcdefghijkl789abcdefghijk89abcdefghij9abcdefghiabcdefghbcdefgcdefde1232435467856765ba98765434c5abcd9a98765bca7898767bab989a123456789abc123456789ab23456789a1234567893456784567213654edfedcgfedcbhgfedcbaihgfedcba9jihgfedcba98kjihgfedcba987lkjihgfedcba9876mlkjihgfedcba98765nmlkjihgfedcba987654onmlkjihgfedcba9876543ponmlkjihgfedcba98765432qponmlkjihgfedcba987654321","28":"123456789abcdefghijklmnopqr56789abcde6789abcd789abc89ab9a67897654658765432345768789abcde6545f676a98978abcdabc9ab89a789678675654edcbagfhgfeihgfedjihgfedckjihgfedcblkjihgfedcbamlkjihgfedcba9nmlkjihgfedcba98onmlkjihgfedcba987ponmlkjihgfedcba9876qponmlkjihgfedcba987653456789abcde123456789abcdefghijklmnopqrf23456789abcde123456789abcdefghijklmnopqfghijklmnoponmlkjihgfedcba987654321nmlkjihgfedcba98765432mlkjihgfedcba9876543lkjihgfedcba987654kjihgfedcba98765jihgfedcba9876ihgfedcba987hgfedcba98gfedcba9fedcbaedcbdclmno","29":"123456789abcdefghijklmnopqrs23456789abcdefghijklmnopqr3456789abcdefghijklmnopq456789abcdefghijklmnop56789abcdefghijklmno6789abcdefghijklmn789abcdefghijklm89abcdefghijkl9abcdefghijkabcdefghijbcdefghicdefghdefgef23456789abcd3456789abc456789ab56789a678978345621234534232165476543234546123879876a98765ba987654cba9876543dcba98765432edcba987654321fegfedhgfedcihgfedcbjihgfedcbakjihgfedcba9lkjihgfedcba98mlkjihgfedcba987nmlkjihgfedcba9876onmlkjihgfedcba98765ponmlkjihgfedcba987654qponmlkjihgfedcba9876543rqponmlkjihgfedcba98765432srqponmlkjihgfedcba987654321","30":"123456789abcdefghijklmnopqrst456789abcdefghijklmnopqrs56789abcdefghijklmnopqr6789abcdefghijklmnopq789abcdefghijklmnop89abcdefghijklmno9abcdefghijklmnabcdefghijklmbcdefghijklcdefghijkdefghijefghifghgabcb9878656da798978a9bacba9864735645645efdcba7876987653456edcba987867354b9acba98dcba987edcba9876fedcba98765123456789abcde23456789abcdfe1234567gfhgihgfedjihgfedckjihgfedcblkjihgfedcbamlkjihgfedcba9nmlkjihgfedcba98onmlkjihgfedcba987ponmlkjihgfedcba9876qponmlkjihgfedcba98765rqponmlkjihgfedcba987654srqponmlkjihgfedcba9876543tsrqponmlkjihgfedcba98765432feghijklmnopqrs123456789abcdefghijklmnopqr","31":"123456789abcdefghijklmnopqrstu23435465476587659876a9876ba987cba987dcba98edcba98fedcba9gfedcba9hgfedcbaihgfedcbajihgfedcbkjihgfedcblkjihgfedcmlkjihgfedcnmlkjihgfedonmlkjihgfedponmlkjihgfeqponmlkjihgferqponmlkjihgfsrqponmlkjihgfedcba987654321tsrqponmlkjihg23456789abcdefghijklmnopqrstu3456789abcde456789abcd56789abc6789ab8798a9654323456784657657432143235465465798a93abcdebcda67898abc79ab689a78976545678765343fghijklmnopqrstfghijklmnopqrsefghijklmnopqrefghijklmnopqdefghijklmnopdefghijklmnocdefghijklmncdefghijklmbcdefghijklbcdefghijkabcdefghijabcdefghi9abcdefgh9abcdefg89abcdef89abcde789abcd789abc6789ab6789a5678956784567456345342321","32":"123456789abcdefghijklmnopqrstuv256789abcdefghijklmnopqrstu6789abcdefghijklmnopqrst789abcdefghijklmnopqrs89abcdefghijklmnopqr9abcdefghijklmnopqabcdefghijklmnopbcdefghijklmnocdefghijklmndefghijklmefghijklfghijkghijhi1876543gfedcba9876543256789abcdefgh6789abcdefg789abcdef89abcde9abcdabc789ab654765487659876589a789434765678769abcdefgbcdefabcdeh9abcdgf5a98978abcab9a897846765edcbijihkjihglkjihgfmlkjihgfenmlkjihgfedonmlkjihgfedcponmlkjihgfedcbqponmlkjihgfedcbarqponmlkjihgfedcba9srqponmlkjihgfedcba98tsrqponmlkjihgfedcba987utsrqponmlkjihgfedcba9876vutsrqponmlkjihgfedcba987653456789abcdefgh23456789abcdefg123456789abcdefghijklmnopqrstuhijklmnopqrst123456789abcdefghijklmnopqrs","33":"123456789abcdefghijklmnopqrstuvw23456789abcdefghijklmnopqrstuv3456789abcdefghijklmnopqrstu456789abcdefghijklmnopqrst56789abcdefghijklmnopqrs6789abcdefghijklmnopqr789abcdefghijklmnopq89abcdefghijklmnop9abcdefghijklmnoabcdefghijklmnbcdefghijklmcdefghijkldefghijkefghijfghigh23456789abcdef3456789abcde456789abcd56789abc6789ab789a89234567345645231213243215465437654328765432198a987ba9876cba98765dcba987654edcba9876543fedcba98765432gfedcba987654321hgihgfjihgfekjihgfedlkjihgfedcmlkjihgfedcbnmlkjihgfedcbaonmlkjihgfedcba9ponmlkjihgfedcba98qponmlkjihgfedcba987rqponmlkjihgfedcba9876srqponmlkjihgfedcba98765tsrqponmlkjihgfedcba987654utsrqponmlkjihgfedcba9876543vutsrqponmlkjihgfedcba98765432wvutsrqponmlkjihgfedcba987654321","34":"123456789abcdefghijklmnopqrstuvwx456789abcdefghijklmnopqrstuvw56789abcdefghijklmnopqrstuv6789abcdefghijklmnopqrstu789abcdefghijklmnopqrst89abcdefghijklmnopqrs9abcdefghijklmnopqrabcdefghijklmnopqbcdefghijklmnopcdefghijklmnodefghijklmnefghijklmfghijklghijkhijibcdca9b8a7968765456e7345f8697a89babcdcb9abg87edcfedcb6a987867545634567hba987659876gfedacba987654cbdcba9edcba98fedcba987123456789abcde23456789abcdhgfedcbba987654gfedcba9876534hg12345678ihjikjihgflkjihgfemlkjihgfednmlkjihgfedconmlkjihgfedcbponmlkjihgfedcbaqponmlkjihgfedcba9rqponmlkjihgfedcba98srqponmlkjihgfedcba987tsrqponmlkjihgfedcba9876utsrqponmlkjihgfedcba98765vutsrqponmlkjihgfedcba987654wvutsrqponmlkjihgfedcba9876543xwvutsrqponmlkjihgfedcba98765432hgijklmnopqrstuvw123456789abcdefghijklmnopqrstuv","35":"123456789abcdefghijklmnopqrstuvwxy23435465476587659876a9876ba987cba987dcba98edcba98fedcba9gfedcba9hgfedcbaihgfedcbajihgfedcbkjihgfedcblkjihgfedcmlkjihgfedcnmlkjihgfedonmlkjihgfedponmlkjihgfeqponmlkjihgferqponmlkjihgfsrqponmlkjihgftsrqponmlkjihgutsrqponmlkjihgvutsrqponmlkjihwvutsrqponmlkjihgfedcba987654321xwvutsrqponmlkji23456789abcdefghijklmnopqrstuvwxy3456789abcdefg456789abcdef56789abcde6789abcd789abc89aba9876543213456789a54657687234567823453423679abcdefgbcdef568454a98abcde79abcd89abc9ab687689a5789267876546354hijklmnopqrstuvwxhijklmnopqrstuvwghijklmnopqrstuvghijklmnopqrstufghijklmnopqrstfghijklmnopqrsefghijklmnopqrefghijklmnopqdefghijklmnopdefghijklmnocdefghijklmncdefghijklmbcdefghijklbcdefghijkabcdefghijabcdefghi9abcdefgh9abcdefg89abcdef89abcde789abcd789abc6789ab6789a5678956784567456345342321","36":"123456789abcdefghijklmnopqrstuvwxyzcba987657898defcdba9bcdefghaba9cdecbadcbfgedcfede876543298786543765469abc87987654a98bab9acdbc7687989ab6afedcdfgh79efedcb8a9gfedcba98ihgfedcba985765478ihgfedcba34567891jkjilkjihmlkjihgnmlkjihgfonmlkjihgfeponmlkjihgfedqponmlkjihgfedcrqponmlkjihgfedcbsrqponmlkjihgfedcbatsrqponmlkjihgfedcba9utsrqponmlkjihgfedcba98vutsrqponmlkjihgfedcba987wvutsrqponmlkjihgfedcba9876xwvutsrqponmlkjihgfedcba98765yxwvutsrqponmlkjihgfedcba98765423456789abcdefghijklmnopqrstuvwxyz23456789abcdefgh123456789abcdefghijklmnopqrstuvwxyijklmnopqrstuvwxhijklmnopqrstuvwvutsrqponmlkjihgfedcba987654321utsrqponmlkjihgfedcba98765432tsrqponmlkjihgfedcba9876543srqponmlkjihgfedcba987654rqponmlkjihgfedcba98765qponmlkjihgfedcba9876ponmlkjihgfedcba987onmlkjihgfedcba98nmlkjihgfedcba9mlkjihgfedcbalkjihgfedcbkjihgfedcjihgfedihgfehgfgonmlkjihmlkjipjqrstuvk","37":"123456789abcdefghijklmnopqrstuvwxyzA23456789abcdefghijklmnopqrstuvwxyz3456789abcdefghijklmnopqrstuvwxy456789abcdefghijklmnopqrstuvwx56789abcdefghijklmnopqrstuvw6789abcdefghijklmnopqrstuv789abcdefghijklmnopqrstu89abcdefghijklmnopqrst9abcdefghijklmnopqrsabcdefghijklmnopqrbcdefghijklmnopqcdefghijklmnopdefghijklmnoefghijklmnfghijklmghijklhijkij23456789abcdefgh3456789abcdefg456789abcdef56789abcde6789abcd789abc89ab9a1321457687654345678923456781234567823456754321432365465a9ba98cba987dcba9876edcba98765fedcba987654gfedcba9876543hgfedcba98765432ihgfedcba987654321jikjihlkjihgmlkjihgfnmlkjihgfeonmlkjihgfedponmlkjihgfedcqponmlkjihgfedcbrqponmlkjihgfedcbasrqponmlkjihgfedcba9tsrqponmlkjihgfedcba98utsrqponmlkjihgfedcba987vutsrqponmlkjihgfedcba9876wvutsrqponmlkjihgfedcba98765xwvutsrqponmlkjihgfedcba987654yxwvutsrqponmlkjihgfedcba9876543zyxwvutsrqponmlkjihgfedcba98765432Azyxwvutsrqponmlkjihgfedcba987654321","38":"123456789abcdefghijklmnopqrstuvwxyzAB2654578967896785345678a9a34567897654ba9876543cbdcbaedcba9fedcba98gfedcba987hgfedcba9876ihgfedcba98765jihgfedcba987654kjihgfedcba9876543123456789ab12lkjmlkjinmlkjihonmlkjihgponmlkjihgfqponmlkjihgferqponmlkjihgfedsrqponmlkjihgfedctsrqponmlkjihgfedcbutsrqponmlkjihgfedcbavutsrqponmlkjihgfedcba9wvutsrqponmlkjihgfedcba98xwvutsrqponmlkjihgfedcba987yxwvutsrqponmlkjihgfedcba9876zyxwvutsrqponmlkjihgfedcba98765Azyxwvutsrqponmlkjihgfedcba987654lmnopqrstuvwxyzABk3456789abcdefghijklmnopqrstuvwxyzA23456789abcdefghijklmnopqrstuvwxyz123456789abcdefghijklmnopqrstuvwxyxwvutsrqponmlkjihgfedcba987654321wvutsrqponmlkjihgfedcba98765432vutsrqponmlkjihgfedcba9876543utsrqponmlkjihgfedcba987654tsrqponmlkjihgfedcba98765srqponmlkjihgfedcba9876rqponmlkjihgfedcba987qponmlkjihgfedcba98ponmlkjihgfedcba9onmlkjihgfedcbanmlkjihgfedcbmlkjihgfedclkjihgfedkjihgfejihgfihgqprstsuvuorwvntutxwvustsmrqrspqropqnopqrstsrqlutkmnoplmnopqrqsjklmnop","39":"123456789abcdefghijklmnopqrstuvwxyzABC23456789abcdefghijklmnopqrstuvwxyzAB3456789abcdefghijklmnopqrstuvwxyzA456789abcdefghijklmnopqrstuvwxyz56789abcdefghijklmnopqrstuvwxy6789abcdefghijklmnopqrstuvwx789abcdefghijklmnopqrstuvw89abcdefghijklmnopqrstuv9abcdefghijklmnopqrstuabcdefghijklmnopqrstbcdefghijklmnopqrscdefghijklmnopqrdefghijklmnopqefghijklmnopfghijklmnoghijklmnhijklmijkljk23456789abcdefghi3456789abcdefgh456789abcdefg56789abcdef6789abcde789abcd89abcba4321923456789a76543215465324367897865476567873243546542365987bacba9dcba98edcba987fedcba9876gfedcba98765hgfedcba987654ihgfedcba9876543jihgfedcba98765432b123456789akjlkjimlkjihnmlkjihgonmlkjihgfponmlkjihgfeqponmlkjihgfedrqponmlkjihgfedcsrqponmlkjihgfedcbtsrqponmlkjihgfedcbautsrqponmlkjihgfedcba9vutsrqponmlkjihgfedcba98wvutsrqponmlkjihgfedcba987xwvutsrqponmlkjihgfedcba9876yxwvutsrqponmlkjihgfedcba98765zyxwvutsrqponmlkjihgfedcba987654Azyxwvutsrqponmlkjihgfedcba9876543BAzyxwvutsrqponmlkjihgfedcba98765432CBAzyxwvutsrqponmlkjihgfedcba987654321"};
  const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFG';
  const NS = 'http://www.w3.org/2000/svg';

  // Greedy replay (Lemma 2.1): swap the largest card on the left with the smallest on the right.
  // Exchanges that touch different bins share a time step, which keeps the drawing compact.
  function solve(n) {
    const bins = Array.from({ length: n }, (_, i) => [2 * (n - i) - 2, 2 * (n - i) - 1]);
    const clock = new Array(n).fill(0);
    const tracks = Array.from({ length: 2 * n }, () => []);
    const slot = (bin, k) => bin + (k ? 0.68 : 0.32);
    const mark = (bin, t) => bins[bin].forEach((c, k) => {
      const tr = tracks[c], y = slot(bin, k), last = tr[tr.length - 1];
      if (last && last[1] !== y && last[0] < t - 1) tr.push([t - 1, last[1]]);
      tr.push([t, y]);
    });
    bins.forEach((_, b) => mark(b, 0));
    for (const ch of WORDS[n]) {
      const b = DIGITS.indexOf(ch), L = bins[b - 1], R = bins[b];
      const t = Math.max(clock[b - 1], clock[b]) + 1;
      const x = L.pop(), y = R.shift();
      L.push(y); R.push(x);
      L.sort((p, q) => p - q); R.sort((p, q) => p - q);
      clock[b - 1] = clock[b] = t;
      mark(b - 1, t); mark(b, t);
    }
    const end = Math.max(...clock) + 1; // a flat lead-out so the last swap isn't cut off
    tracks.forEach(tr => { const l = tr[tr.length - 1]; if (l[0] < end) tr.push([end, l[1]]); });
    return { tracks, end, moves: WORDS[n].length };
  }

  document.querySelectorAll('.bins').forEach(fig => {
    const plot = fig.querySelector('.bins-plot');
    const range = fig.querySelector('input');
    const out = fig.querySelector('output');
    const text = fig.querySelector('.bins-text');
    let sol, svg, n;

    const say = () => { text.textContent = `${n} bins with two cards each, reversed in ${sol.moves} exchanges between neighbours. No shorter solution exists.`; };

    function render(animate) {
      n = Number(range.value);
      sol = solve(n);
      svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', `-1 0 ${sol.end + 1} ${n}`);
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      sol.tracks.forEach((tr, c) => {
        const p = document.createElementNS(NS, 'path');
        let d = `M-1 ${tr[0][1]}H0`;
        for (let i = 1; i < tr.length; i++) {
          const [x0, y0] = tr[i - 1], [x1, y1] = tr[i], mid = (x0 + x1) / 2;
          d += y0 === y1 ? `H${x1}` : `C${mid} ${y0} ${mid} ${y1} ${x1} ${y1}`;
        }
        p.setAttribute('d', d);
        p.style.stroke = `color-mix(in oklab, var(--accent) ${Math.round(100 * (1 - (c >> 1) / (n - 1)))}%, color-mix(in srgb, var(--fg) 32%, var(--bg)))`;
        svg.append(p);
      });
      if (animate) svg.classList.add('draw');
      plot.replaceChildren(svg);
      out.textContent = `${n} bins`;
      say();
    }

    const yAt = (tr, x) => {
      for (let i = 1; i < tr.length; i++) if (tr[i][0] >= x) {
        const [x0, y0] = tr[i - 1], [x1, y1] = tr[i];
        return y0 + (y1 - y0) * (x1 === x0 ? 1 : (x - x0) / (x1 - x0));
      }
      return tr[tr.length - 1][1];
    };
    plot.addEventListener('pointermove', e => {
      const r = plot.getBoundingClientRect();
      const x = Math.min(sol.end, Math.max(0, (e.clientX - r.left) / r.width * (sol.end + 1) - 1));
      const y = (e.clientY - r.top) / r.height * n;
      let best = 0, gap = Infinity;
      sol.tracks.forEach((tr, c) => { const g = Math.abs(yAt(tr, x) - y); if (g < gap) { gap = g; best = c; } });
      svg.classList.add('lit');
      [...svg.children].forEach((p, c) => p.classList.toggle('on', c === best));
      const to = (best >> 1) + 1;
      text.textContent = `This card starts in bin ${n + 1 - to} and ends in bin ${to}.`;
    });
    const clear = () => { svg.classList.remove('lit'); say(); };
    plot.addEventListener('pointerleave', clear);
    plot.addEventListener('pointercancel', clear);
    range.addEventListener('input', () => render(false));
    if (innerWidth < 600) range.value = 11;
    render(true);
  });
})();
