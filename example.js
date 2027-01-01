const cast = {
  mang_jose: { base: "lolo", balat: "kayumanggi", shirt: "#4f7a5a" },
  mira: { base: "batang_babae", balat: "kayumanggi", shirt: "#e0b04a" },
  puring: { base: "tindera", balat: "mestiza", shirt: "#a0463c" },
  nilo: { base: "empleyado", balat: "morena", shirt: "#3f5f8a" },
  nilo_bata: { base: "batang_lalaki", balat: "morena" },
};
// Each line holds narration, location, framing, camera move, cast and optional cues.
const rows = `Nakalimutan ni Mang Jose ang batang hindi nakalimot sa kanya.|bahay mukha zoom|j:duda|suspense
Kahapon, ipinagbili niya ang martilyo. Ngayon, hawak ito ng isang estranghero.|bahay two pull|j:shock n:neutral:hold:martilyo
"Sino ka? Bakit nasa iyo ang martilyo ko?"|bahay balikat push|j:duda:point n:ngiti:hold:martilyo||j
"Ako po si Nilo. Ako po ang tumawag kay Aling Puring."|bahay close push|n:ngiti:telepono:cellphone||n
"Kuya, ikaw po ba si Lord?" tanong ni Mira.|kusina medium right|m:duda:think||m
Natawa si Nilo. "Hindi po. Napag-utusan lang siguro."|kusina two left|n:halakhak:tawa m:happy|pop|n
"Wala akong kilalang Nilo," sabi ni Mang Jose.|kusina tagilid push|j:isip:kamot||j
"Dalawampung taon na po ang nakaraan, sa terminal."|terminal malayo taas|b:sad:upo|whoosh
Sampung taong gulang noon si Nilo, at walang mauwian.|terminal close push|b:sad
Gabi-gabi siyang natutulog sa tabi ng mga bus.|terminal mataas baba|b:tulog:tulog|makina
Isang gabi, may karpinterong umupo sa tabi niya.|terminal wide right|b:duda:upo j:ngiti:upo:martilyo
Iisa lang ang pagkain nito, at wala ring pera.|terminal kamay push|j:pagod:hold:pagkain
Pero hinati niya iyon, at ibinigay ang mas malaki.|terminal two push|b:shock j:ngiti:hold:pagkain
"Kumain ka na. Busog pa ako," sabi ng karpintero.|terminal balikat still|b:gutom:kain:pagkain j:happy||j
Hindi iyon totoo. Kumakalam ang sikmura niya.|terminal close push|j:gutom:yuko
"Babayaran ko po kayo," pangako ng bata.|terminal low taas|b:iyak||b
"Gagawa ang Diyos ng paraan. Balang araw, ikaw naman ang gagamitin niya."|terminal mukha zoom|j:ngiti||j
Matagal na tumitig si Mang Jose sa lalaki.|kusina balikat push|j:isip n:sad
"Ikaw 'yung batang ayaw kumain ng ulo ng isda?"|kusina close push|j:shock:think||j
Napaiyak si Nilo. Naalala na siya ni Tatay Jose.|kusina mukha zoom|n:iyak
"Isda po ang hinati niyo. Kaya isda ang ipinadala ko."|kusina kamay push|n:ngiti:hold:isda||n
Noong isang buwan, nakita niya ang martilyong may letrang J.|eskinita gilid left|n:shock j:pagod:walk:martilyo|whoosh
Sinundan niya ito hanggang sa eskinita, at nagtanong kay Puring.|eskinita wide right|n:isip:walk p:duda:hip|hakbang
"Sabi niya, hindi kayo tatanggap. Kaya pinadaan ko sa kanya."|kusina medium still|n:nahihiya:kamot||n
"Nang isauli niyo ang bayong, ako na mismo ang pumunta."|kusina two push|j:nahihiya n:happy:hold:bayong||n
"Binili ni Puring ang martilyo para maibalik ko sa inyo."|palengke two left|p:ngiti:hold:martilyo n:happy|whoosh
Umiling si Mang Jose. "Hindi ako humihingi ng bayad."|bahay low taas|j:neutral:halukipkip||j
"Hindi po ito limos, Tay. Matagal ko na po itong utang."|bahay close push|n:sad||n
Iniabot ni Nilo ang martilyo, gamit ang dalawang kamay.|bahay two push|j:shock n:ngiti:hold:martilyo|ding
"May pinto po ang bahay ko. Kayo po sana ang gumawa."|bahay medium right|n:happy:point||n
Hindi na nakasagot si Mang Jose. Umiyak na lang siya.|bahay mukha push|j:iyak
Akala niya, nagtampo ang Diyos noong Biyernes.|simbahan mataas layo|j:sad:luhod
Papunta na pala ang sagot.|simbahan tanawin taas||kampana
Kinagabihan, naghati silang lahat sa cake, pati si Puring.|kusina grupo pull|j:halakhak:palakpak m:kilig:cheer p:happy:kain:pagkain|tagumpay
Kinaumagahan, naglagay ng bigas si Mang Jose sa bayong.|kusina kamay push|j:ngiti:hold:bayong
"Lo, kanino po 'yan? Kakaunti na nga lang po sa atin."|kusina balikat still|j:ngiti:hold:bayong m:duda:hip||m
"Sa kapitbahay, Nak. Walang usok ang kusina nila."|kusina close push|j:happy||j
Iniwan niya ito sa pinto, kumatok, at mabilis na umalis.|eskinita medium left|j:kindat:takbo:bayong|katok
Minsan, ang paraan ng Diyos ay ang kamay ng kapwa.|eskinita malayo layo|j:ngiti:walk m:happy:wave
Ikaw, sino ang ginamit ng Diyos para makaraos ka?|bahay close push|j:ngiti:idle:martilyo`;
const ids = {
  j: "mang_jose",
  m: "mira",
  p: "puring",
  n: "nilo",
  b: "nilo_bata",
};
const props = {
  2: ["pinto", [-1.1, 0, -0.6]],
  5: ["cake", [0.8, 0, 0.5], 0.7],
  8: ["bus", [0, 0, -2.5]],
  10: ["bus", [0, 0, -1.8]],
  26: ["tindahan", [0, 0, -1.5]],
  30: ["pinto", [-0.9, 0, -0.4]],
  34: ["cake", [0, 0, 0.9], 0.7],
  35: ["sako", [0.8, 0, 0.3], 0.7],
  37: ["kaldero", [0.8, 0, 0.5], 0.7],
  38: ["pinto", [-0.9, 0, -0.4]],
};
const shots = rows.split("\n").map((row, i) => {
  const k = i + 1,
    [say, location, people, sfx, speaker] = row.split("|");
  const [set, cam, move] = location.split(" ");
  const chars = people
    ? people.split(" ").map((token, j, list) => {
        const [key, face, pose = "idle", hold] = token.split(":");
        return {
          id: ids[key],
          face,
          pose,
          hold,
          at:
            list.length === 3
              ? [-1.1, 0, 1.1][j]
              : list.length === 2
                ? ["left", "right"][j]
                : k === 30
                  ? "right"
                  : "center",
          emote: k === 5 ? "tanong" : undefined,
          labas: k === 38 ? "kanan" : undefined,
        };
      })
    : [];
  const [id, at, laki] = props[k] || [];
  return {
    say,
    set,
    cam,
    move,
    chars,
    talk: ids[speaker],
    on: cam === "balikat" ? ids[speaker || "n"] : undefined,
    sfx: [29, 38].includes(k) ? { id: sfx, sa: 0.5 } : sfx || undefined,
    gamit: id ? [{ id, at, laki }] : undefined,
    alaala: (k >= 8 && k <= 17) || [22, 23, 26, 32].includes(k) || undefined,
    light:
      set === "terminal" || [26, 34].includes(k)
        ? "gabi"
        : [22, 23, 32, 40].includes(k)
          ? "hapon"
          : k === 33
            ? "araw"
            : undefined,
    ilaw: [11, 12, 13, 14, 16, 17, 26, 34].includes(k) || undefined,
    cap:
      k === 8
        ? say.replace("Dalawampung", "20")
        : k === 9
          ? say.replace("Sampung", "10")
          : undefined,
  };
});
export default {
  part: 3,
  kuwento: "Laging May Dumarating Kay Mang Jose",
  cast,
  shots,
};
