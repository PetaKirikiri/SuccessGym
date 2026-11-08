const names=['rice','riceberry','mash','potatoes','pumpkin','quinoa','broccoli','carrot','zucchini','tomatoes','cucumber','pepper','oak','cos','edamame','corn','radish','shallot','cheddar','bacon','feta','mango','blueberries','avocado','asparagus'];
const rows=[0,260,530,775,1030,1254];
export function produceOutlineIcon(name){
 const n=names.indexOf(name);if(n<0)return '';
 const col=n%5,row=Math.floor(n/5),x=col*250.8,y=rows[row],w=250.8,h=rows[row+1]-y;
 return `<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true" focusable="false" style="overflow:hidden;mix-blend-mode:multiply"><defs><clipPath id="produce-${name}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><image clip-path="url(#produce-${name})" href="/bistro/produce-outline-sheet-v1.png" width="1254" height="1254"/></svg>`;
}
