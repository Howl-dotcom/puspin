// ===== CSP-safe GLB parsing: decode embedded textures in memory (no blob:/data: fetch) =====
function glbParse(buf,onLoad,onErr){
  LOAD.begin();const _ok=onLoad,_er=onErr;let _fin=false;const fin=()=>{if(!_fin){_fin=true;LOAD.end();}};
  onLoad=g=>{try{_ok(g);}finally{fin();}};onErr=e=>{fin();if(_er)_er(e);};
  try{
    const u8=new Uint8Array(buf),dv=new DataView(buf),jl=dv.getUint32(12,true);
    const json=JSON.parse(new TextDecoder().decode(u8.subarray(20,20+jl)));
    const binOff=20+jl+8,binLen=u8.length>20+jl?dv.getUint32(20+jl,true):0,bin=u8.subarray(binOff,binOff+binLen);
    const imgBytes=(json.images||[]).map(im=>{
      if(im.bufferView!==undefined){const bv=json.bufferViews[im.bufferView];return {b:bin.subarray(bv.byteOffset||0,(bv.byteOffset||0)+bv.byteLength),t:im.mimeType||'image/png'};}
      if(im.uri&&im.uri.startsWith('data:')){const c=im.uri.indexOf(',');const s=atob(im.uri.slice(c+1));const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return {b:a,t:im.uri.slice(5,im.uri.indexOf(';'))};}
      return null;});
    const slots=[];// per material: [prop, texInfo, srgb]
    (json.materials||[]).forEach((m,mi)=>{const L=[];const p=m.pbrMetallicRoughness||{};
      if(p.baseColorTexture){L.push(['map',p.baseColorTexture,1]);delete p.baseColorTexture;}
      if(p.metallicRoughnessTexture){L.push(['roughnessMap',p.metallicRoughnessTexture,0],['metalnessMap',p.metallicRoughnessTexture,0]);delete p.metallicRoughnessTexture;}
      if(m.normalTexture){L.push(['normalMap',m.normalTexture,0]);delete m.normalTexture;}
      if(m.emissiveTexture){L.push(['emissiveMap',m.emissiveTexture,1]);delete m.emissiveTexture;}
      if(m.occlusionTexture){L.push(['aoMap',m.occlusionTexture,0]);delete m.occlusionTexture;}
      if(!m.name)m.name='glbmat'+mi;slots[mi]=[m.name,L];});
    const texs=json.textures||[],samps=json.samplers||[];
    delete json.textures;delete json.images;delete json.samplers;
    if(json.extensionsUsed)json.extensionsUsed=json.extensionsUsed.filter(e=>e!=='KHR_texture_transform');
    if(json.extensionsRequired)json.extensionsRequired=json.extensionsRequired.filter(e=>e!=='KHR_texture_transform');
    // rebuild GLB with the stripped JSON
    let js=new TextEncoder().encode(JSON.stringify(json));const pad=(4-js.length%4)%4;
    const jsP=new Uint8Array(js.length+pad);jsP.set(js);jsP.fill(32,js.length);
    const total=12+8+jsP.length+(binLen?8+binLen:0),out=new Uint8Array(total),odv=new DataView(out.buffer);
    odv.setUint32(0,0x46546C67,true);odv.setUint32(4,2,true);odv.setUint32(8,total,true);
    odv.setUint32(12,jsP.length,true);odv.setUint32(16,0x4E4F534A,true);out.set(jsP,20);
    if(binLen){odv.setUint32(20+jsP.length,binLen,true);odv.setUint32(24+jsP.length,0x004E4942,true);out.set(bin,28+jsP.length);}
    const decode=i=>{const d=imgBytes[i];if(!d)return Promise.resolve(null);
      if(window.createImageBitmap)return createImageBitmap(new Blob([d.b],{type:d.t}),{imageOrientation:'none',premultiplyAlpha:'none'}).catch(()=>null);
      return Promise.resolve(null);};
    Promise.all(imgBytes.map((_,i)=>decode(i))).then(bms=>{
      const cache={};
      const mkTex=(ti,srgb)=>{const td=texs[ti.index];if(!td||!bms[td.source])return null;const key=ti.index+'_'+srgb;if(cache[key])return cache[key];
        const t=new THREE.Texture(bms[td.source]);t.flipY=false;t.encoding=srgb?THREE.sRGBEncoding:THREE.LinearEncoding;
        const s=samps[td.sampler]||{};const W={33071:THREE.ClampToEdgeWrapping,33648:THREE.MirroredRepeatWrapping,10497:THREE.RepeatWrapping};
        t.wrapS=W[s.wrapS]||THREE.RepeatWrapping;t.wrapT=W[s.wrapT]||THREE.RepeatWrapping;
        if(s.magFilter===9728)t.magFilter=THREE.NearestFilter;if(s.minFilter===9728)t.minFilter=THREE.NearestFilter;
        const tt=ti.extensions&&ti.extensions.KHR_texture_transform;if(tt){if(tt.offset)t.offset.fromArray(tt.offset);if(tt.scale)t.repeat.fromArray(tt.scale);if(tt.rotation)t.rotation=tt.rotation;}
        t.needsUpdate=true;return cache[key]=t;};
      new THREE.GLTFLoader().parse(out.buffer,'',g=>{
        const byName={};slots.forEach(s=>{if(s)byName[s[0]]=s[1];});
        g.scene.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{const L=byName[m.name];if(!L)return;
          L.forEach(([prop,ti,srgb])=>{const t=mkTex(ti,srgb);if(t&&prop in m){m[prop]=t;if(prop==='map'&&m.color)m.color.setRGB(m.color.r,m.color.g,m.color.b);}});m.needsUpdate=true;});});
        onLoad(g);},onErr);
    }).catch(e=>onErr&&onErr(e));
  }catch(e){onErr&&onErr(e);}
}


