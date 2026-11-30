import {GLTFLoader} from './vendor/GLTFLoader.js';
import {Vector3 as THREE_V,Group as THREE_G} from './vendor/three.module.js';
export async function loadFoodKit(){
 const gltf=await new GLTFLoader().loadAsync(new URL('./assets/food-kit.glb',import.meta.url).href);
 const assets=new Map(gltf.scene.children.map(o=>[o.name,o]));
 // v1.11: 最初の画面の小物（紙袋のスパゲッティ）。読めなくても、ほかの場面は動く。
 try{const intro=await new GLTFLoader().loadAsync(new URL('./assets/intro-kit.glb',import.meta.url).href);for(const o of [...intro.scene.children]){o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;m.userData.sharedFood=true;}});assets.set(o.name,o);}}catch{}
 for(const n of ['spaghetti','water_pasta','ragu','pan_ragu','parmesan','basil','plate','tomato','tomato_slice','onion','onion_slice','carrot','carrot_slice'])if(!assets.has(n))throw new Error('Missing food asset: '+n);
 smoothSauceCenter(assets.get('pan_ragu'),1.47,t=>.045+.045*(1-t*t));smoothSauceCenter(assets.get('ragu'),.94,t=>.12-.30*t**1.2);
 gltf.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.userData.sharedFood=true;}});
 return {make(name,parent){const src=assets.get(name);if(!src){const g=new THREE_G();parent.add(g);return g;}const o=src.clone(true);parent.add(o);return o;},names:[...assets.keys()]};
}
// v1.10: ソースの面は、真ん中の1点へ波の筋が集まって「つまんだ」形に見えていた。
// 真ん中の近くだけ波を消して、なめらかな面にする（形のファイル food-kit.glb はそのまま）。
// glbはY上：高さ＝y、真ん中からの距離＝xとzから。radius＝Blenderで作った時の半径、base(t)＝波の無い高さ。
export function smoothSauceCenter(root,radius,base){const mesh=root?.children.find(o=>o.isMesh&&/_ragu$/.test(o.name));if(!mesh)return false;const pos=mesh.geometry.attributes.position;for(let i=0;i<pos.count;i++){const t=Math.hypot(pos.getX(i),pos.getZ(i))/radius;if(t>=.5)continue;const k=t/.5,w=k*k*(3-2*k),b=base(t);pos.setY(i,b+(pos.getY(i)-b)*w);}pos.needsUpdate=true;// 真ん中の扇の三角形と外の四角形で、面の向き（表裏）が逆だった。真ん中のまわりの光の向きが打ち消し合い、暗い星形に見えていた → すべて上向きにそろえる。
const idx=mesh.geometry.index;if(idx){const a=new THREE_V(),c=new THREE_V(),d=new THREE_V();for(let f=0;f<idx.count;f+=3){const i0=idx.getX(f),i1=idx.getX(f+1),i2=idx.getX(f+2);a.fromBufferAttribute(pos,i0);c.fromBufferAttribute(pos,i1).sub(a);d.fromBufferAttribute(pos,i2).sub(a);if(c.cross(d).y<0){idx.setX(f+1,i2);idx.setX(f+2,i1);}}idx.needsUpdate=true;}
// 光が正しく当たって明るいオレンジに見えるので、前のトマトの赤（画面の平均の色）に近づける。材料は2つの面で共有なので1回だけ。
const m=mesh.material;if(m?.color&&!m.userData.deepened){m.color.multiply({r:.66,g:.44,b:.53});m.userData.deepened=true;}mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere();return true;}
