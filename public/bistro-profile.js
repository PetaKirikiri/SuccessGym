export const PROFILE_KEY='muscle-bistro:profile:v1';
export const PROFILE_FIELDS=['height','weight','age','sex','goal','meals','activity','days'];
export function readProfile(storage){
  try{
    const saved=JSON.parse(storage.getItem(PROFILE_KEY));
    if(saved?.version!==1 || !saved.fields || typeof saved.fields!=='object')return null;
    return Object.fromEntries(PROFILE_FIELDS.filter(key=>typeof saved.fields[key]==='string').map(key=>[key,saved.fields[key]]));
  }catch{return null;}
}
export function saveProfile(storage,fields){
  try{storage.setItem(PROFILE_KEY,JSON.stringify({version:1,fields:Object.fromEntries(PROFILE_FIELDS.map(key=>[key,String(fields[key]??'')]))}));return true;}catch{return false;}
}
