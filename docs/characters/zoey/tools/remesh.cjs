// fewer triangles and a fresh, tidy texture layout. usage: node remesh.cjs <meshopt_simplifier.js> <watlas.js> <work folder> <triangles>
// reads P.bin (float32 xyz) and I.bin (uint32), both welded; writes P2.bin, U2.bin, I2.bin. Libraries: npm meshoptimizer 0.22, watlas 1.0
const [,,lib,wat,dir,tris]=process.argv,fs=require('fs'),path=require('path'),url=require('url');
const rd=(f,T)=>{const d=fs.readFileSync(path.join(dir,f));return new T(d.buffer.slice(d.byteOffset,d.byteOffset+d.length))},wr=(f,a)=>fs.writeFileSync(path.join(dir,f),Buffer.from(a.buffer,a.byteOffset,a.byteLength));
(async()=>{const q=require(lib),S=q.MeshoptSimplifier||q;await S.ready;const P=rd('P.bin',Float32Array),I=rd('I.bin',Uint32Array);
const[r,e]=S.simplify(I,P,3,tris*3,.05,[]);const to=new Map(),p=[],ix=Uint32Array.from(r,i=>{if(!to.has(i)){to.set(i,p.length/3);p.push(P[i*3],P[i*3+1],P[i*3+2])}return to.get(i)}),V=Float32Array.from(p);
console.log('triangles',ix.length/3,'points',V.length/3,'error',e.toFixed(5));
const w=await import(url.pathToFileURL(wat));await w.Initialize();const A=new w.Atlas();A.addMesh({vertexPositionData:V,vertexCount:V.length/3,vertexPositionStride:12,indexData:ix,indexCount:ix.length});
A.generate({maxCost:4,normalDeviationWeight:1.5,maxIterations:3},{padding:5,resolution:2048,bilinear:true,blockAlign:false,bruteForce:false});
const m=A.getMesh(0),o=new Uint32Array(m.indexCount);m.getIndexArray(o);const P2=new Float32Array(m.vertexCount*3),U2=new Float32Array(m.vertexCount*2);for(let i=0;i<m.vertexCount;i++){const v=m.getVertex(i);P2.set(V.subarray(v.xref*3,v.xref*3+3),i*3);U2[i*2]=v.uv[0]/A.width;U2[i*2+1]=v.uv[1]/A.height}
console.log('atlas',A.width,A.height,'pages',A.atlasCount,'charts',A.chartCount,'vertices',m.vertexCount);wr('P2.bin',P2);wr('U2.bin',U2);wr('I2.bin',o);process.exit(0)})();
