// Material token sets. Each class redefines the kit's tone tokens, so every
// solid keeps its four-tone shading but in the colour of what it is made of.
// Light theme only. The stand (base, trim) is a muted beige so it sits on the
// white figure cards of the hub site without looking yellowed.

const M = {
  base: ["#d0c9be", "#beb5a7", "#c6bdb1", "#ccc5b9", "#d4cec3", "#e6e0d8", "#83796c"],
  floor: ["#eadcc5", "#cdb795", "#d6c2a2", "#dfcdb0", "#e6d6bc", "#efe3cf", "#a58c68"],
  wall: ["#efe6d6", "#d9cbb4", "#e0d4c0", "#e8ddcb", "#ede4d4", "#f7f0e4", "#b5a283"],
  trim: ["#e9e5de", "#ccc5bb", "#d5cec5", "#ddd7ce", "#e3ded7", "#f3f0eb", "#a2998b"],
  frame: ["#d9c2a0", "#a98760", "#b6946b", "#c2a077", "#cdad85", "#e4cca9", "#7d6040"],
  wood: ["#c79868", "#8b5a33", "#9c6a40", "#ad7a4d", "#bc895b", "#d8ab7d", "#5f3c22"],
  cushion: ["#d9c9b4", "#b19c82", "#bea98f", "#cab69d", "#d4c2aa", "#e7dbc9", "#8e7a61"],
  metal: ["#e9eeee", "#9aa5a7", "#b1babc", "#c6cecf", "#d7dede", "#f6f9f9", "#6c7677"],
  dark: ["#7c8687", "#4c5455", "#586162", "#646e6f", "#707a7b", "#909a9b", "#323738"],
  skin: ["#e0ac89", "#b4744f", "#c2835e", "#cd916c", "#d69e7a", "#e9bb9a", "#87533a"],
  hair: ["#4a3a30", "#211914", "#2a211b", "#332822", "#3d3029", "#5a483c", "#140f0c"],
  sweater: ["#8fb2a6", "#557a6f", "#628679", "#6f9385", "#7c9f92", "#a5c3b9", "#3d5951"],
  denim: ["#7f93b3", "#46577a", "#526587", "#5e7294", "#6a7fa0", "#93a6c2", "#323f5a"],
  shoe: ["#8e654a", "#5a3b29", "#664431", "#724e39", "#7e5841", "#a17a5d", "#3d281b"],
  sole: ["#efe4d2", "#bba98d", "#c8b79c", "#d4c4ab", "#dfd1ba", "#f7efe2", "#8f7d62"],
  film: ["#f2f7f7", "#c7d5d6", "#d3dfe0", "#dfe8e9", "#e9f0f1", "#fbfdfd", "#8ea5a6"],
  port: ["#e7eeed", "#a9b9b8", "#b9c7c6", "#c8d4d3", "#d6e0df", "#f3f7f6", "#7f9696"],
  portDark: ["#b9c9c7", "#7f9696", "#8ca3a2", "#99b0ae", "#a6bbb9", "#c9d8d6", "#5c7373"],
  clamp: ["#cfe0da", "#6f8f86", "#7f9e95", "#8fada4", "#9fbcb3", "#d9e8e3", "#40574f"],
  dressing: ["#f6eee0", "#d7c8b0", "#e0d3be", "#e9dfcd", "#f0e8da", "#fffaf2", "#b4a284"],
  pouch: ["#e8dcc6", "#b9a37f", "#c6b18e", "#d2bf9e", "#ddcbad", "#f1e7d6", "#8c7550"],
  fresh: ["#9fcbe8", "#3f7eab", "#4b8cba", "#5a9ac6", "#69a7d0", "#b7dbf1", "#2f6890"],
  used: ["#ebd09a", "#a87a36", "#b78843", "#c59651", "#d0a45f", "#f2deb4", "#8a6126"],
  tissue: ["#f4dfd8", "#c98f85", "#d6a096", "#e1b2a8", "#eac3ba", "#fbeae5", "#9c7468"],
  capillary: ["#e88d8d", "#a43f45", "#b54d52", "#c45c60", "#d06d70", "#f2a5a5", "#7e2b31"],
  sheet: ["#fbf6ec", "#d8cdbb", "#e2d8c8", "#ebe3d5", "#f2ebe0", "#fffdf8", "#b3a68f"],
  pillow: ["#fffaf0", "#dcd1bf", "#e6dccc", "#eee6d8", "#f5efe4", "#ffffff", "#b8aa92"],
  blanket: ["#e1cfc3", "#a88e7f", "#b69c8c", "#c3aa9a", "#cfb8a8", "#ecdfd6", "#86695a"],
  pyjama: ["#b4cad8", "#6b8aa0", "#7896ab", "#86a3b7", "#94b0c2", "#c9dbe6", "#4c677b"],
  cycler: ["#f4f1ea", "#bdb9ae", "#cac6bc", "#d6d2c9", "#e1ded6", "#fbfaf6", "#8f8b80"],
  rug: ["#d7b9a2", "#a7836b", "#b48f77", "#c19c84", "#cca891", "#e6cfbd", "#8a6a54"],
  trayMat: ["#e4ddd0", "#aea493", "#bbb2a1", "#c8c0b0", "#d4cdbf", "#f0ebe2", "#8d836f"],
  tube: ["#eef4f4", "#a5b8b9", "#b8c8c9", "#cad7d8", "#dbe5e5", "#ffffff", "#7f9696"],
  // transplant anatomy
  artery: ["#e5847a", "#9e3432", "#b14341", "#c4524f", "#d3625e", "#f2aaa2", "#7a2423"],
  vein: ["#93a6d4", "#3d5592", "#4a63a1", "#5872ae", "#6681bb", "#b2c3e8", "#2d3f70"],
  ureter: ["#f2e1b6", "#b89a5b", "#c6a96a", "#d3b77a", "#ddc48a", "#f9eed0", "#8e7440"],
  kidneyOld: ["#d9c3b6", "#9a8072", "#a88e80", "#b59b8d", "#c2a99b", "#e8d7cd", "#76604f"],
  graft: ["#cf7e6e", "#7f3a32", "#8f463d", "#a05349", "#b06156", "#e8a596", "#5e2620"],
  graftPale: ["#e6cbc1", "#a98378", "#b79286", "#c4a094", "#d0aea2", "#f1e0d9", "#86655b"],
  bladder: ["#efc3b8", "#b47a6e", "#c2887c", "#cf968a", "#daa497", "#f8dcd3", "#8c5a50"],
  bone: ["#f2eadb", "#c1b291", "#cdbf9f", "#d8cbad", "#e2d7bc", "#fbf6ea", "#998a69"],
  disc: ["#e3e8e6", "#a9b3b0", "#b8c1be", "#c6cecb", "#d3dad7", "#f3f6f5", "#86908d"],
  muscle: ["#dca598", "#9e5f55", "#ad6c61", "#bb7a6e", "#c8887c", "#ecbdb2", "#7c4840"],
  steel: ["#e4e8ea", "#8c969a", "#9ea8ac", "#b0b9bc", "#c1c9cc", "#f5f7f8", "#5d6669"],
  block: ["#f2d6cd", "#c08d82", "#cc9b90", "#d8a99e", "#e2b8ad", "#f9e6df", "#9c7468"],
  stent: ["#a8d2ee", "#4f8db8", "#5e9ac4", "#6ea7ce", "#7eb3d7", "#cbe6f7", "#3a7099"],
};

export const MATERIAL_CSS = Object.entries(M)
  .map(([name, [top, s0, s1, s2, s3, lit, line]]) =>
    `.m-${name}{--anatomy-paper:${s2};--anatomy-face:${s3};--anatomy-top:${top};--anatomy-shade-0:${s0};--anatomy-shade-1:${s1};--anatomy-shade-2:${s2};--anatomy-shade-3:${s3};--anatomy-lit-top:${lit};--anatomy-lit-shade:${s3};--anatomy-hi:${line};--anatomy-mid:${line};--anatomy-lo:${line};--anatomy-faint:${line}99;--anatomy-dot:${line}}`)
  .join("\n") + `
.m-skyNight{fill:#c9d9e4;stroke:#9fb3c0;stroke-width:.6px}
.m-skyDay{fill:#f6e2bd;stroke:#c9ab7c;stroke-width:.6px}
.m-picture{fill:#efe2cc;stroke:#b99a74;stroke-width:.6px}
.m-tube .tb-body{fill:#e3ecec}.m-tube .tb-shine{fill:#ffffff}.m-tube .tb-shade{fill:#bccccd}
.m-metal .tb-body{fill:#c6cecf}.m-metal .tb-shine{fill:#f6f9f9}.m-metal .tb-shade{fill:#9aa5a7}
.m-artery .tb-body{fill:#c95a55}.m-artery .tb-shine{fill:#f0a59c}.m-artery .tb-shade{fill:#9e3432}
.m-vein .tb-body{fill:#6176ad}.m-vein .tb-shine{fill:#aebfe6}.m-vein .tb-shade{fill:#3d5592}
.m-ureter .tb-body{fill:#e6cf96}.m-ureter .tb-shine{fill:#faf0d4}.m-ureter .tb-shade{fill:#b89a5b}
.m-stent .tb-body{fill:#79b0d6}.m-stent .tb-shine{fill:#d2ebfa}.m-stent .tb-shade{fill:#4f8db8}`;
