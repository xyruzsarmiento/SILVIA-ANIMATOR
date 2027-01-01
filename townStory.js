export const townStory = {
  style: "roblox",
  kuwento: "In This Town, Nobody Looks Down",
  cast: {
    kai: { base: "teen", shirt: "#2173ec", hair: "#653122", backpack: true },
    mia: {
      base: "batang_babae",
      shirt: "#fc5985",
      hair: "#ad4727",
      hat: "beanie",
    },
    mayor: { base: "mayor", shirt: "#27334f", hair: "#30252a", glasses: true },
  },
  shots: [
    {
      say: "In this town, nobody was allowed to look down.",
      set: "sky",
      cam: "aerial",
      move: "fly",
      chars: [],
    },
    {
      say: "Every house floated above the clouds.",
      set: "sky",
      cam: "follow",
      move: "push",
      chars: [{ id: "kai", pose: "walk", back: true }],
    },
    {
      say: "Every bridge had a bell.",
      set: "sky",
      cam: "two",
      move: "orbit",
      chars: [
        { id: "kai", at: "left", pose: "point" },
        { id: "mia", at: "right", face: "duda", scarf: "#ffcc21" },
      ],
    },
    {
      say: "The mayor said the ground was gone.",
      set: "town",
      cam: "low",
      move: "push",
      on: "mayor",
      chars: [{ id: "mayor", face: "angry", pose: "point" }],
    },
    {
      say: "Then Mia dropped her scarf.",
      set: "sky",
      cam: "close",
      move: "zoom",
      chars: [
        {
          id: "mia",
          face: "shock",
          pose: "gasp",
          scarf: "#ffcc21",
          drop: true,
        },
      ],
    },
    {
      say: "And someone below shouted,",
      set: "sky",
      cam: "overhead",
      move: "pull",
      chars: [
        { id: "kai", pose: "yuko" },
        { id: "mia", at: "right", pose: "yuko" },
      ],
    },
    {
      say: "Hey! You forgot this!",
      set: "snow",
      light: "hapon",
      cam: "medium",
      move: "push",
      talk: "kai",
      chars: [{ id: "kai", pose: "wave", face: "happy" }],
    },
    {
      say: "There was a whole town under the clouds.",
      set: "snow",
      cam: "aerial",
      move: "fly",
      chars: [],
    },
    {
      say: "Same streets. Same clock.",
      set: "town",
      light: "gabi",
      cam: "aerial",
      move: "orbit",
      ulan: true,
      chars: [],
    },
    {
      say: "And another boy with my face.",
      set: "town",
      light: "gabi",
      cam: "two",
      move: "push",
      chars: [
        { id: "kai", at: "left", face: "shock", pose: "gasp" },
        { id: "kai", at: "right", face: "ngiti", pose: "wave" },
      ],
    },
    {
      say: "Only he was looking up.",
      set: "town",
      cam: "close",
      light: "gabi",
      move: "zoom",
      chars: [{ id: "kai", pose: "lookUp", face: "duda" }],
    },
  ],
};
export const townPrompt = `Create an original "In this town" animated story about [YOUR IDEA] for Silvia's Roblox mode. Return only one JSON5-style const STORY object. Start with "In this town..." and a strange rule, reveal it through character actions, end with a surprising twist. Write 15–28 short shots. Keep character IDs, clothing and locations consistent. Start with a sweeping aerial, then alternate close reactions, full-body staging and tracking shots. Example format:
const STORY={style:'roblox',kuwento:'Title',cast:{leo:{base:'teen',shirt:'#e64537',hair:'#482d22',backpack:true}},shots:[
{say:'In this town, nobody slept.',set:'town',cam:'aerial',move:'fly',light:'gabi',chars:[]},
{say:'Except me.',set:'town',cam:'close',move:'push',talk:'leo',chars:[{id:'leo',at:'center',pose:'gasp',face:'shock'}]}]};
Use only these options:
set: town (clock tower and shops), sky (floating village and bridges), snow (snowy mountain village), bahay, kusina, tindahan, terminal, eskinita, palengke, simbahan. light: araw, hapon, gabi. Optional ulan:true outdoors. snow has automatic snowfall.
base: teen, mayor, empleyado, tindera, lolo, batang_lalaki, batang_babae, rider. Optional hair, skin, shirt and pants are hex colors. Optional hat:'beanie', glasses:true, backpack:true.
cam: aerial (outdoor establishing shot with chars:[]), overhead, follow (walk away from camera), two, grupo, wide, medium, low, close, mukha, tagilid, balikat, kamay. move: fly, orbit, push, pull, zoom, left, right, taas, baba, still. Use on:'id' to focus, talk:'id' for dialogue. Omit talk for narration. Put character dialogue in double quotes inside say, with narration outside the quotes. Use separate shots for different speakers.
For each character: at: left, center, right or a numeric horizontal position. Optional scarf (hex color) with drop:true to drop it. Optional back:true or labas:'kanan' or 'kaliwa'. face: neutral, happy, ngiti, duda, sad, iyak, angry, shock, tulog, kindat. pose: idle, gasp, lookUp, walk, takbo, point, wave, cheer, jump, think, yuko, upo, luhod, tulog, hip, hold, kain, telepono, iyak, palakpak. Optional hold: martilyo, cellphone, pagkain, isda, bayong.
Each say is a single spoken line. Optional shot fields: duration in seconds, cap for caption text, sfx:'ding', 'whoosh', 'katok' or 'suspense', gamit:[{id:'cake',at:[1,0,0],laki:.7}] with cake, pinto, bus, tindahan, kaldero or sako. No executable code.`;
