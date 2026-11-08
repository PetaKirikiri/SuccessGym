// Adult-only planning estimates, not a clinical prescription.
// Protein reference: ISSN 2017, https://doi.org/10.1186/s12970-017-0177-8
// PAL reference: https://www.niddk.nih.gov/bwp
export function estimatePlan({age,height,weight,sex,activity,days,goal,meals}) {
  if ([age,height,weight,days,activity,meals].some(v=>v==='' || v==null)) return null;
  [age,height,weight,days,activity,meals]=[age,height,weight,days,activity,meals].map(Number);
  if (![age,height,weight,days,activity,meals].every(Number.isFinite) ||
      age<18 || age>120 || height<100 || height>250 || weight<30 || weight>350 ||
      !Number.isInteger(days) || days<0 || days>7 || !Number.isInteger(activity) || activity<0 || activity>3 ||
      !Number.isInteger(meals) || meals<1 || meals>5 || !['Male','Female'].includes(sex)) return null;
  const resting=10*weight+6.25*height-5*age+(sex==='Male'?5:-161);
  // Frequency is a coarse lower bound, NOT an extra exercise calorie allowance.
  // Avoid adding exercise on top of an activity level that already includes it.
  const frequencyFloor=days>=5?1.8:days>=3?1.6:1.4;
  const pal=Math.max([1.4,1.6,1.8,2][activity],frequencyFloor);
  const maintenance=resting*pal;
  const dailyKcal=Math.round(maintenance*({'Lose weight':.9,'Build muscle':1.05}[goal]??1));
  const dailyProtein=Math.round(weight*(days>0 || ['Build muscle','Lose fat & build muscle'].includes(goal)?1.6:.8));
  // A configurable recipe-planning split, not a measured individual fat need.
  const mealFat=dailyKcal*.30/9/meals;
  return {dailyKcal,dailyProtein,mealKcal:dailyKcal/meals,mealProtein:dailyProtein/meals,mealFat,meals,pal};
}

export const energy=([p,c,f])=>4*(p+c)+9*f;

// Fit protein and carbohydrate ingredients independently. Never invent ingredients
// or silently exceed the kitchen's portion limits to claim the target is met.
export function fitPortions({target,current,bounds,macros}) {
  if(bounds.oil){
    const clamp=(v,b)=>Math.max(b.min,Math.min(b.max,Math.round(v/b.step)*b.step));
    const fatTarget=target.mealFat??target.mealKcal*.30/9;
    let best={...current},bestScore=Infinity;
    // Search actual food weights. Oil is explicit in the recipe and its control;
    // it supplies fat, never fictitious calories added to the chart alone.
    for(let protein=bounds.protein.min;protein<=bounds.protein.max;protein+=bounds.protein.step){
      for(let base=bounds.base.min;base<=bounds.base.max;base+=bounds.base.step){
        const candidate={...current,protein,base,oil:0};
        const withoutOil=macros(candidate);
        candidate.oil=clamp((target.mealKcal-energy(withoutOil))/9,bounds.oil);
        const m=macros(candidate);
        const score=100*((energy(m)-target.mealKcal)/target.mealKcal)**2+
          4*((m[0]-target.mealProtein)/target.mealProtein)**2+
          ((m[2]-fatTarget)/fatTarget)**2;
        if(score<bestScore){best=candidate;bestScore=score;}
      }
    }
    return best;
  }
  const result={...current};
  const search=(key,score,wanted)=>{
    let lo=bounds[key].min,hi=bounds[key].max;
    for(let i=0;i<24;i++){
      const mid=(lo+hi)/2;
      if(score(macros({...result,[key]:mid}))<wanted)lo=mid;else hi=mid;
    }
    const {min,max,step}=bounds[key];
    result[key]=Math.max(min,Math.min(max,Math.round((lo+hi)/2/step)*step));
  };
  for(let i=0;i<4;i++){
    search('protein',m=>m[0],target.mealProtein);
    search('base',energy,target.mealKcal);
  }
  return result;
}
