// Generated charcoal outline atlas mapping. Artwork created with image generation.
const atlas={
  "chicken": {
    "sheet": "proteins",
    "index": 0
  },
  "tofu": {
    "sheet": "proteins",
    "index": 1
  },
  "pangasius": {
    "sheet": "proteins",
    "index": 2
  },
  "tempeh": {
    "sheet": "proteins",
    "index": 3
  },
  "shrimp": {
    "sheet": "proteins",
    "index": 4
  },
  "tuna": {
    "sheet": "proteins",
    "index": 5
  },
  "tenderloin": {
    "sheet": "proteins",
    "index": 6
  },
  "seabass": {
    "sheet": "proteins",
    "index": 7
  },
  "salmon": {
    "sheet": "proteins",
    "index": 8
  },
  "picanha": {
    "sheet": "proteins",
    "index": 9
  },
  "egg": {
    "sheet": "proteins",
    "index": 10
  },
  "broccoli": {
    "sheet": "plants",
    "index": 0
  },
  "carrot": {
    "sheet": "plants",
    "index": 1
  },
  "zucchini": {
    "sheet": "plants",
    "index": 2
  },
  "tomatoes": {
    "sheet": "plants",
    "index": 3
  },
  "cucumber": {
    "sheet": "plants",
    "index": 4
  },
  "pepper": {
    "sheet": "plants",
    "index": 5
  },
  "oak": {
    "sheet": "plants",
    "index": 6
  },
  "cos": {
    "sheet": "plants",
    "index": 7
  },
  "edamame": {
    "sheet": "plants",
    "index": 8
  },
  "corn": {
    "sheet": "plants",
    "index": 9
  },
  "pumpkin": {
    "sheet": "plants",
    "index": 10
  },
  "radish": {
    "sheet": "plants",
    "index": 11
  },
  "shallot": {
    "sheet": "plants",
    "index": 12
  },
  "asparagus": {
    "sheet": "plants",
    "index": 13
  },
  "rice": {
    "sheet": "bases-extras",
    "index": 0
  },
  "riceberry": {
    "sheet": "bases-extras",
    "index": 1
  },
  "mash": {
    "sheet": "bases-extras",
    "index": 2
  },
  "potatoes": {
    "sheet": "bases-extras",
    "index": 3
  },
  "quinoa": {
    "sheet": "bases-extras",
    "index": 4
  },
  "cheddar": {
    "sheet": "bases-extras",
    "index": 5
  },
  "bacon": {
    "sheet": "bases-extras",
    "index": 6
  },
  "feta": {
    "sheet": "bases-extras",
    "index": 7
  },
  "mango": {
    "sheet": "bases-extras",
    "index": 8
  },
  "blueberries": {
    "sheet": "bases-extras",
    "index": 9
  },
  "avocado": {
    "sheet": "bases-extras",
    "index": 10
  },
  "wrap": {
    "sheet": "bases-extras",
    "index": 11
  },
  "bowl": {
    "sheet": "bases-extras",
    "index": 12
  },
  "oil": {
    "sheet": "bases-extras",
    "index": 13
  },
  "sugar": {
    "sheet": "bases-extras",
    "index": 14
  },
  "salt": {
    "sheet": "bases-extras",
    "index": 15
  },
  "sauce-thai": {
    "sheet": "sauces",
    "index": 0
  },
  "sauce-seafood": {
    "sheet": "sauces",
    "index": 1
  },
  "sauce-teriyaki": {
    "sheet": "sauces",
    "index": 2
  },
  "sauce-demi": {
    "sheet": "sauces",
    "index": 3
  },
  "sauce-sesame": {
    "sheet": "sauces",
    "index": 4
  },
  "sauce-garlic": {
    "sheet": "sauces",
    "index": 5
  },
  "sauce-aioli": {
    "sheet": "sauces",
    "index": 6
  },
  "sauce-caesar": {
    "sheet": "sauces",
    "index": 7
  },
  "sauce-cashew": {
    "sheet": "sauces",
    "index": 8
  },
  "sauce-balsamic": {
    "sheet": "sauces",
    "index": 9
  },
  "sauce-pepper": {
    "sheet": "sauces",
    "index": 10
  },
  "sauce-gravy": {
    "sheet": "sauces",
    "index": 11
  },
  "sauce-sriracha": {
    "sheet": "sauces",
    "index": 12
  },
  "sauce-bbq": {
    "sheet": "sauces",
    "index": 13
  },
  "grill": {
    "sheet": "sauces",
    "index": 14
  },
  "boil": {
    "sheet": "sauces",
    "index": 15
  }
};
export function generatedIngredientIcon(name){
 const item=atlas[name];if(!item)return '';
 const x=(item.index%4)*100/3,y=Math.floor(item.index/4)*100/3;
 return '<span class="generated-ingredient" aria-hidden="true" style="background-image:url(/bistro/icons-'+item.sheet+'.png);background-position:'+x+'% '+y+'%"></span>';
}
export const generatedIngredientNames=Object.keys(atlas);

