// Generated artwork, cropped by viewport; one shared image request.
const boxes={"chicken": [65, 75, 255, 275], "tofu": [390, 160, 275, 185], "pangasius": [700, 150, 370, 175], "tempeh": [40, 505, 295, 200], "shrimp": [360, 470, 285, 235], "tuna": [700, 490, 370, 195], "tenderloin": [60, 825, 265, 210], "seabass": [340, 845, 335, 175], "salmon": [695, 835, 375, 185], "picanha": [45, 1170, 270, 190], "egg": [390, 1170, 250, 190]};
export function proteinOutlineIcon(name){
 const box=boxes[name];if(!box)return '';
 const [x,y,w,h]=box;
 return `<svg class="protein-outline-icon" viewBox="${x-5} ${y-5} ${w+10} ${h+10}" fill="none" stroke="none" aria-hidden="true" focusable="false" style="mix-blend-mode:multiply;overflow:hidden"><defs><clipPath id="protein-crop-${name}"><rect x="${x-5}" y="${y-5}" width="${w+10}" height="${h+10}" /></clipPath></defs><image clip-path="url(#protein-crop-${name})" href="/bistro/protein-outline-sheet-v2.png" width="1086" height="1448" /></svg>`;
}
