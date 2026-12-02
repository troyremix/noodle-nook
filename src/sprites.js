/* Original 48-pixel illustrations for the noodle shop. */
(() => {
  "use strict";
  const size = 48;
  const ink = "#493f38", wood = "#a66841", lightWood = "#dca76a";
  const skin = "#efb68d", blush = "#d78b75", sun = "#ffdeb0";
  const hair = "#494745", darkHair = "#353d3f", shine = "#696160";
  const olive = "#687850", leaf = "#87955a", lightLeaf = "#acb878";
  const cache = new Map();

  function brushes(canvas) {
    const ctx = canvas.getContext("2d");
    function rect(color, x, y, width = 1, height = 1) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, width, height);
    }
    // Centre-sampled scanlines keep diagonals and highlights on the pixel grid.
    function poly(color, vertices) {
      const ys = vertices.filter((_, i) => i % 2);
      for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
        const crossings = [];
        for (let i = 0, j = vertices.length - 2; i < vertices.length; j = i, i += 2) {
          const [x1, y1, x2, y2] = [vertices[j], vertices[j + 1], vertices[i], vertices[i + 1]];
          if ((y1 > y + .5) !== (y2 > y + .5)) {
            crossings.push(x1 + (y + .5 - y1) * (x2 - x1) / (y2 - y1));
          }
        }
        crossings.sort((a, b) => a - b);
        for (let k = 0; k + 1 < crossings.length; k += 2) {
          const left = Math.ceil(crossings[k] - .5);
          rect(color, left, y, Math.ceil(crossings[k + 1] - .5) - left);
        }
      }
    }
    function line(color, points) {
      for (let i = 2; i < points.length; i += 2) {
        let x = points[i - 2], y = points[i - 1];
        const endX = points[i], endY = points[i + 1];
        const dx = Math.abs(endX - x), dy = -Math.abs(endY - y);
        const sx = x < endX ? 1 : -1, sy = y < endY ? 1 : -1;
        let err = dx + dy;
        while (true) {
          rect(color, x, y);
          if (x === endX && y === endY) break;
          const e = 2 * err;
          if (e >= dy) {err += dy; x += sx;}
          if (e <= dx) {err += dx; y += sy;}
        }
      }
    }
    function ellipse(color, cx, cy, rx, ry) {
      for (let y = cy - ry; y <= cy + ry; y++) {
        const dx = Math.floor(rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)));
        rect(color, cx - dx, y, dx * 2 + 1, 1);
      }
    }
    return {rect, poly, line, ellipse};
  }

  function face(b, elder) {
    const {poly, rect, line} = b;
    poly(ink,[14,13,30,11,36,16,37,23,39,26,36,27,35,32,30,35,25,35,24,39,18,36,18,31,14,28,12,23]);
    poly(skin,[16,14,30,13,35,17,35,23,38,26,35,26,34,31,29,34,25,34,23,38,19,35,19,30,15,27,13,22]);
    poly("#d79878",[15,20,19,23,19,27,24,31,28,33,25,34,23,38,19,35,19,30,15,27,13,22]);
    rect(sun,32,22,2,3); rect(sun,35,25,2);
    rect(blush,23,26,4); rect(blush,34,26,2);
    if (elder) {
      line("#726458",[21,21,24,20,26,20]); rect("#726458",32,20,3);
      line("#554a43",[22,24,24,23,26,24]); rect(ink,32,23,2);
      rect("#ca8b72",22,26,3); rect("#ca8b72",32,26,2);
      line("#cfc4a6",[27,28,29,27,32,28,34,28]);
      line("#975f51",[28,30,31,31,33,30]);
      rect("#d9b399",26,32,3);
    } else {
      line("#78594a",[21,21,23,20,25,20]); rect("#78594a",31,20,3);
      rect(ink,23,23,2,2); rect(ink,32,22,2,2);
      line("#a46153",[28,29,30,30,33,29]); rect(sun,29,31,2);
    }
  }

  function lin(b) {
    const {poly, rect, line} = b;
    poly(darkHair,[11,12,16,7,23,5,29,6,33,8,36,14,35,24,37,29,36,31,31,30,28,32,14,32,9,29,10,24,8,22,10,19]);
    poly(ink,[7,46,9,40,14,36,18,34,24,34,30,35,37,37,40,40,43,46]);
    poly("#d9ba8b",[8,45,11,40,15,37,18,36,22,38,27,35,35,38,39,40,42,45]);
    poly("#f5dcaa",[9,44,12,40,16,38,19,40,18,45]); rect("#f5dcaa",33,40,4,4);
    face(b,false);
    poly(darkHair,[10,16,13,11,18,8,24,7,30,8,34,12,36,16,34,19,30,18,27,15,26,19,22,21,23,17,20,21,17,22,16,26,18,30,14,29,12,26,13,29,10,28,11,24,9,23]);
    poly(hair,[11,16,15,11,21,8,28,9,32,11,34,15,30,15,26,12,21,14,17,18,14,23,13,20,11,22]);
    line(shine,[13,15,17,11,21,10,25,10]); rect("#796d62",27,10,2);
    line(shine,[17,22,17,19,21,15]); rect("#9e805e",15,26,2);
    poly("#52664c",[14,37,17,35,21,41,27,41,30,35,33,36,32,42,35,46,14,46,16,41]);
    poly(leaf,[16,38,17,36,20,41,18,42]); poly(olive,[17,44,20,42,29,42,31,39,32,45,17,46]);
    rect("#ead3a2",19,41); rect("#ead3a2",29,41);
    rect("#d6be88",26,43,4); rect("#94a473",26,44,4);
    // Small hair blossom from her flower stall.
    rect("#bf785e",13,16,3,3); rect("#efbb82",12,17,5); rect("#ffd18f",14,15,1,5); rect("#f2a54e",14,17);
  }

  function zhou(b) {
    const {poly, rect, line} = b;
    poly(ink,[6,46,8,40,14,36,19,34,28,34,35,36,40,40,43,46]);
    poly("#527875",[7,45,10,40,16,37,21,35,27,35,36,38,39,41,41,45]);
    poly("#72928b",[9,44,12,40,17,38,19,38,16,41,14,45]);
    poly("#364f52",[34,37,37,38,35,43,36,46,30,46]);
    face(b,true);
    poly("#aaa497",[11,18,24,15,25,18,21,20,19,23,17,23,17,28,14,29,14,27,12,27]);
    rect("#d1c5ae",14,22,2,5); rect("#cabca4",18,20,2,3);
    poly("#344d4b",[9,18,10,12,13,8,18,6,26,5,33,8,35,12,34,15,41,16,42,18,36,20,26,18,18,19,13,21,10,21]);
    poly("#618380",[11,14,13,10,18,8,26,7,31,9,33,12,32,14,22,14,12,17]);
    poly("#7e9b90",[14,12,17,9,23,8,25,8,21,10,18,13,14,14]);
    poly("#416460",[11,17,22,15,31,14,33,15,32,17,19,17,12,20]);
    rect("#c99d56",29,14,3,2); rect("#f2d694",30,14);
    line("#516c60",[33,16,38,17,40,17]);
    poly("#b4b6a5",[18,34,23,37,26,36,26,39,23,41,19,38]);
    poly("#adc0ac",[27,36,29,34,32,35,29,40,26,39]);
    line("#a27e51",[14,37,16,37,28,45]); line("#c29a65",[14,36,16,36,29,45]);
    rect("#d8b169",32,41,4); rect("#395b5a",32,42,4); rect("#d9bf88",24,42);
  }

  function mother(b) {
    const {poly, rect, line, ellipse} = b;
    ellipse(ink,12,16,7,7); ellipse("#66504b",12,15,6,5);
    line("#8c6960",[8,15,10,12,14,12]); rect("#b98159",15,18,2,3);
    poly(ink,[13,18,14,12,17,8,23,6,30,7,35,11,36,16,35,22,32,28,18,30,13,26]);
    poly(ink,[5,46,8,40,14,37,20,35,28,34,35,36,40,40,43,46]);
    poly("#b96f62",[7,45,9,41,15,38,20,36,27,36,35,37,39,41,41,45]);
    poly("#d7917b",[9,45,10,42,14,39,19,38,14,45]); rect("#db9a80",35,40,2,3);
    face(b,false);
    poly("#4b4241",[12,18,16,12,20,9,26,8,32,10,35,13,36,17,32,17,28,14,27,13,24,16,20,18,17,21,17,27,14,26,13,23]);
    poly("#67524d",[15,15,18,11,22,9,28,9,32,11,27,11,22,14,18,15,15,18]);
    line("#8d6554",[16,14,20,11,23,10]); rect("#af8a60",15,18,2);
    rect("#ebc06c",16,27,2,2); rect("#fff0b6",16,27);
    poly("#995d4c",[17,35,19,34,26,39,29,35,32,34,34,36,30,40,27,41,28,46,22,46,23,40]);
    poly("#daa061",[17,35,19,35,25,38,27,39,24,40,20,38]);
    poly("#ebba75",[26,39,29,36,31,35,32,36,28,40,26,40]);
    poly("#dba15f",[25,41,27,41,26,45,23,45]); rect("#f0c181",24,44,2);
  }

  function noodle(b, broth) {
    const {rect, poly, line, ellipse} = b;
    const porcelain="#d6e1cf", bright="#f9f0d5", teal="#4f8384", deep="#36585a";
    line("#a47650",[28,22,43,4]); line("#e5b077",[29,21,43,5]);
    line("#815d46",[30,22,46,7]); line("#efc08a",[32,21,46,8]);
    line("#a9bdb2",[11,14,12,12,11,10,12,7]); line("#bccec3",[19,12,20,10,19,8,20,5]);
    ellipse(deep,24,40,9,3); rect(deep,16,37,16,4);
    poly(deep,[2,21,46,21,44,29,40,34,34,38,29,40,19,40,12,37,7,33,4,28]);
    poly(porcelain,[4,24,44,24,42,29,38,34,31,37,26,39,20,38,14,36,8,32]);
    poly("#a2c0b4",[28,31,43,25,41,31,36,35,29,38,23,39,24,35]);
    line(bright,[7,29,10,32,14,34,18,35]); line(teal,[9,32,13,35,20,37,25,37,31,36,37,33]);
    rect("#a9c9bb",19,40,10); rect(bright,19,39,7);
    ellipse(deep,24,22,22,9); ellipse(bright,24,21,20,7);
    ellipse(broth?"#bd905a":"#b87346",24,21,18,5);
    ellipse(broth?"#e5b674":"#d3914f",24,21,16,4);
    // Individual wavy strands and their toasted shadows.
    for (const p of [[9,21,12,19,17,19,21,21,24,20],[10,23,14,21,17,21,20,23,24,23,28,21,35,21],[15,24,19,24,23,25,28,24,32,22,37,22],[17,18,20,18,24,20,28,19,30,17,34,17]]) {
      line(broth?"#c89958":"#af7541",p.map((v,i)=>i%2?v+1:v));
      line(broth?"#ffe19b":"#f3c470",p);
    }
    if (broth) {
      line("#ffdfa0",[11,20,13,18,17,18,20,20,24,20]);
      line("#ffdfa0",[14,22,17,20,20,21,22,22,26,21,28,19]);
      rect("#829255",15,18,3);rect("#bcc46e",16,17,2);
      rect("#5e8055",26,23,2);rect("#88a061",27,22,2);
      rect("#b98545",34,21,2);rect("#f4cc83",35,20,2);
      line("#e8d7a7",[7,25,11,27,16,28]);
    } else {
      for (const [x,y] of [[13,19],[23,16],[21,19],[30,20],[32,23],[18,23],[26,23],[36,19]]) {
        rect("#53765a",x,y+1,3); rect("#8cac67",x,y,3); rect("#d2ce77",x,y,1);
      }
      line("#a66a3f",[15,17,18,17,20,18]); line("#c68748",[25,21,27,20,29,20]);
    }
    line(bright,[6,24,10,26,15,27,20,28,29,28,36,26,41,24]); rect(teal,14,30,2,2);
    line(teal,[18,32,20,33,22,31,24,33,26,31]); rect(teal,30,30,2,2);
  }

  function lamp(b) {
    const {rect,poly,line}=b;
    rect(ink,23,2,2,6); rect("#bd8d5b",24,2,1,5);
    line(ink,[23,6,17,10]); line(ink,[24,6,30,10]);
    poly("#704b3d",[16,10,32,10,35,13,38,18,38,27,35,32,32,35,16,35,13,32,10,27,10,18,14,12]);
    poly("#dd8551",[16,13,32,13,35,16,36,19,36,25,33,31,30,33,18,33,14,30,12,26,12,20]);
    poly("#f7b66c",[17,14,28,14,31,18,32,22,31,27,28,32,20,32,16,28,15,23]);
    poly("#ffda8a",[20,15,25,15,27,20,27,25,25,30,21,30,19,26,19,20]);
    line("#bd704c",[17,14,15,19,15,26,18,32]); line("#c87851",[30,14,33,19,33,25,30,32]);
    for(const y of [17,22,27]) line("#e1985c",[12,y,18,y+1,28,y+1,35,y]);
    rect(ink,16,9,16,4); rect(wood,18,10,12,2); rect(lightWood,18,10,9);
    rect(ink,17,33,14,4); rect("#a9754d",19,34,10,2); rect("#c68c4b",23,37,2,4);
    rect("#b86749",21,41,5,4); rect("#e4a45c",22,40,2,4); rect("#e9ac64",21,44,1,2);
  }
  function plant(b) {
    const {poly,rect,line}=b;
    const dark="#47674e",middle="#6e8b56",shine="#9da66a";
    const leaves=[
      [23,27,18,23,12,22,8,16,8,13,15,14,19,17], [23,28,23,16,26,10,31,7,32,10,30,18],
      [20,26,19,17,14,11,12,10,12,16,14,22], [25,28,28,22,34,18,40,18,39,22,34,25],
      [26,27,26,20,29,16,34,13,36,13,34,19,31,23], [22,25,19,14,19,8,22,4,25,7,26,14],
      [23,30,18,28,12,27,8,22,12,21,18,23], [25,30,31,26,35,27,38,30,31,31]
    ];
    for (let i=0; i<leaves.length; i++) poly(i%3===0?dark:i%3===1?middle:shine,leaves[i]);
    line(dark,[23,33,23,23,27,15,30,11]); line("#b9b980",[22,7,22,12,23,16]);
    line(middle,[23,30,20,23,15,19,11,16]); line(shine,[28,26,31,23,36,20]); line(dark,[22,30,17,26,13,25]);
    poly(ink,[10,29,38,29,38,33,35,35,33,43,30,45,17,45,14,42,12,35,10,34]);
    poly("#b36c50",[13,33,35,33,32,42,30,44,18,44,15,41]); poly("#d68b62",[14,34,30,34,28,43,19,43,16,40]);
    rect("#c18259",11,30,26,4); rect("#e2ab77",12,30,22); rect("#ab654c",14,34,20);
    rect("#e4a778",17,36,2,4); rect("#98624e",28,42,3);
  }
  function stove(b) {
    const {rect,poly,ellipse,line}=b;
    rect(ink,5,28,38,14);rect(ink,7,41,5,4);rect(ink,36,41,5,4);
    rect("#9caf9b",6,30,36,10);rect("#81988a",29,31,13,9);rect("#d4d3ab",7,30,33,2);
    poly("#adbdab",[6,28,11,23,39,23,43,28]);rect(ink,5,28,38,2);
    rect("#4f6660",9,33,8,5);rect("#cb8755",11,34,5,2);rect("#ffcf77",13,34,2);
    for(const x of [26,35]) {ellipse(ink,x,36,3,3);rect("#c8bd9c",x-1,34,2,3);}
    rect("#5d675d",11,25,24,2);
    poly(ink,[11,15,34,15,33,23,30,26,16,26,12,22]);poly("#9aa99b",[13,17,32,17,31,22,29,24,17,24,14,21]);
    poly("#bdc0a7",[14,17,24,17,25,23,18,23,15,21]);rect(ink,7,16,5,3);rect(ink,34,16,5,3);
    ellipse(ink,23,15,13,3);ellipse("#c8cbb4",23,14,11,2);rect(ink,21,10,5,3);
    line("#a2b4a9",[16,11,17,9,16,6,17,4]);line("#c0cdbb",[29,11,30,8,29,5,30,2]);
  }
  function table(b) {
    const {poly,rect,line}=b;
    rect(ink,11,26,4,11);rect(wood,12,26,2,9);rect(ink,33,24,4,11);rect(wood,34,25,2,8);
    poly(ink,[4,20,29,13,44,20,44,24,18,32,4,25]);poly("#a26746",[5,22,18,28,43,21,43,23,18,30,5,24]);
    poly(lightWood,[6,20,29,14,42,20,18,27]);line("#edc589",[9,20,28,15]);line("#bd8655",[13,22,23,19,27,19]);
    line("#ba8253",[21,24,33,21,36,21]);rect(ink,6,26,4,12);rect(wood,7,27,2,10);
    rect(ink,16,30,5,13);rect(wood,17,30,3,12);rect(lightWood,17,31,1,9);
    rect(ink,38,25,4,13);rect(wood,39,26,2,10);
    // A small ceramic teacup, with the handle facing the seat.
    rect("#64827a",24,15,6,5);rect("#e1dec1",25,15,4,4);rect("#64827a",29,15,3,3);
    rect("#a4754b",25,15,3);rect("#efdfbb",25,14,4);
  }
  function sign(b) {
    const {poly,rect,line}=b;
    poly(ink,[27,10,32,10,40,41,36,41,31,26]); line(wood,[30,14,38,39]);
    poly(ink,[9,12,31,9,35,12,29,42,25,43,25,39,11,41,9,44,5,43]);
    poly(wood,[11,13,32,11,26,40,24,40,25,37,10,39,8,42,7,42]);
    poly("#4f7164",[12,16,29,13,25,34,10,37]);line(lightWood,[10,14,30,11]);line("#f1cd91",[10,38,25,35]);
    // Chalk bowl, steam and the day's two menu strokes.
    line("#e3dcb6",[15,24,23,23,21,26,17,27,15,24]);line("#c9cdab",[18,22,19,20,18,19]);rect("#c9cdab",21,18,1,3);
    line("#c5c6a5",[14,30,22,29]);line("#c5c6a5",[14,33,20,32]);
  }
  function coin(b) {
    const {poly,rect,line}=b;
    poly("#936339",[16,5,30,5,36,9,40,16,40,32,35,39,29,43,17,43,10,38,7,31,7,17,11,9]);
    poly("#d79948",[16,6,29,6,35,10,38,16,38,31,33,37,28,40,17,40,12,36,9,30,9,18,12,11]);
    poly("#f0bd62",[17,8,28,8,33,11,36,17,36,28,32,35,27,38,17,38,12,33,11,28,11,19,13,13]);
    line("#ffe09a",[12,26,12,19,15,13,18,10,26,10]);line("#c58a45",[16,34,18,36,27,36,32,32,34,27]);
    rect("#be8441",18,17,12,14);rect("#ffe39e",19,18,11,12);rect("#a47644",20,19,8,10);
    rect("#c79758",21,20,7,8);rect("#eed39b",13,16,2);
  }
  function book(b) {
    const {poly,line,rect}=b;
    poly(ink,[4,13,18,9,24,11,30,8,40,8,44,10,44,36,29,36,24,39,18,37,4,40]);
    poly("#a46f50",[5,14,18,11,24,13,31,10,43,10,43,35,29,35,24,37,18,36,5,38]);
    poly("#e8c78e",[7,13,17,11,23,13,23,34,17,33,7,35]);poly("#f3dca8",[25,13,30,10,41,10,41,32,31,32,25,34]);
    line("#ad875e",[8,18,16,16,20,16]);line("#caa777",[8,22,17,20]);line("#caa777",[9,26,18,24]);
    line("#c7a677",[28,16,33,14,38,14]);line("#c7a677",[28,20,37,18]);line("#c7a677",[28,24,35,23]);
    rect("#aa6553",33,10,3,10);rect("#c17a60",33,10,1,10);
  }
  const sprites = {
    "guest-lin": lin, "guest-zhou": zhou, "guest-mother": mother,
    bowl: b => noodle(b,false), eggbowl: b => noodle(b,true),
    lamp, plant, stove, table, sign, coin, book
  };
  window.drawSprite = function drawSprite(canvas,name) {
    const painter = Object.prototype.hasOwnProperty.call(sprites,name) && sprites[name];
    if (!canvas || typeof canvas.getContext !== "function" || !painter) return;
    if (!cache.has(name)) {
      const tile = document.createElement("canvas");
      tile.width = tile.height = size;
      painter(brushes(tile));
      cache.set(name,tile);
    }
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cache.get(name),0,0);
  };
})();
