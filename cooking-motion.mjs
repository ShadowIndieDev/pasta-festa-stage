export const clamp01=v=>Math.min(1,Math.max(0,v));
export const smooth=v=>{const t=clamp01(v);return t*t*(3-2*t);};
// Rest -> descending cut -> contact -> recovery. Continuous position and velocity.
export function knifeHeight(t){return t<.44?1.65-1.03*smooth(t/.44):.62+1.03*smooth((t-.44)/.56);}
// v1.9.2: 盛り付けの少なめは7回（2・2・2・1）。v1.14.2 から4回。ほかの回数は4つに等分。
export const PLATE_FEW=[1,1,1,1];// v1.14.2 少なめはパスタ→ソース→チーズ→バジルの1回ずつ（前は2・2・2・1の7回）
export function plateSplit(target){return target===4?PLATE_FEW:[target/4,target/4,target/4,target/4];}
export function platingFractions(count,target){let a=0;return plateSplit(target).map(n=>{const v=clamp01((count-a)/n);a+=n;return v;});}
// index回目（0から）の作業が、どの材料か（0パスタ 1ソース 2チーズ 3バジル）。
export function plateLayer(index,target){let a=0;const s=plateSplit(target);for(let i=0;i<3;i++){a+=s[i];if(index<a)return i;}return 3;}
export function ingredientAt(count,target){return Math.min(2,Math.floor(count/(target/3)));}
