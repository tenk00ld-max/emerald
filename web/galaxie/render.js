// Dessin WebGL : ciel, poussière des galaxies, étoiles.
const Rendu=(()=>{
 const cv=document.getElementById('gl'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
 if(!gl)return null;
 const V='#version 300 es\nprecision highp float;',mk=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,V+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
 const bruit=`float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;
 const plein='out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}';
 const pNeb=mk(plein,`in vec2 v;out vec4 o;${bruit}void main(){vec2 p=v*3.;vec2 q=vec2(fbm(p),fbm(p+4.7));vec2 r=vec2(fbm(p+3.*q+1.7),fbm(p+3.*q+8.3));o=vec4(fbm(p+2.8*r),q.x,r.y,1);}`);
 const pCiel=mk(plein,`in vec2 v;out vec4 o;uniform sampler2D T;uniform vec2 O;uniform float e,g,t,f;uniform mat3 M;uniform vec3 A,B,C;${bruit}
 vec3 tri(vec3 d,float s){vec3 w=pow(abs(d),vec3(3.));w/=w.x+w.y+w.z;return texture(T,d.yz*s+.31).rgb*w.x+texture(T,d.zx*s+.57).rgb*w.y+texture(T,d.xy*s+.12).rgb*w.z;}
 void main(){vec2 p=(vec2(v.x,1.-v.y)-O)*e*vec2(1);vec3 d=normalize(vec3(p.x*f,p.y,1.4))*M;
 vec3 a=tri(d,.45),b=tri(d.yzx,.8);float n=smoothstep(.36,.78,a.r),k=smoothstep(.38,.8,b.r);
 vec3 c=A*(.12+g*.9)+(B*n*n*.62*(.5+a.g)+C*k*k*.42*b.b)*g;
 c+=(h(gl_FragCoord.xy+fract(t))-.5)/255.;o=vec4(c,1);}`);
 // Étoiles de décor : minuscules et ternes, pour ne pas être confondues avec les notes.
 const pLoin=mk(`layout(location=0)in vec4 a;uniform mat3 M;uniform vec2 R,O;uniform float S,k,r,g,t;out float l;void main(){vec3 p=M*(a.xyz*r);float z=1.+p.z;if(z<.05){gl_Position=vec4(2,2,2,1);return;}
 vec2 x=O+p.xy*S/z;gl_Position=vec4(x/R*vec2(2,-2)+vec2(-1,1),0,1);gl_PointSize=k*(1.1+a.w*a.w*1.1);l=g*(.18+.5*a.w*a.w*a.w)*(.8+.2*sin(t*.7+a.w*90.));}`,`in float l;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;o=vec4(vec3(.62,.68,.82)*l*smoothstep(1.,.2,d),1);}`);
 const pPous=mk(`layout(location=0)in vec4 a;layout(location=1)in vec4 na;layout(location=2)in vec4 b;layout(location=3)in vec4 nb;layout(location=4)in vec4 q;
 uniform mat3 M;uniform vec3 C;uniform vec2 R,O,S;uniform float r,s,m,t,k,g;uniform vec3 A,B;out vec4 c;
 vec3 rot(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
 void main(){float e=smoothstep(q.z*.35,q.z*.35+.65,m),w=sin(e*3.1416);
 vec3 p=mix(rot(a.xyz,S.x),rot(b.xyz,S.y),e);p=rot(p,w*(q.z-.5)*1.8)*(1.+w*q.x*.5);p.z+=w*sin(q.w*40.)*.35;
 p+=.005*vec3(sin(t*.5+q.z*60.),cos(t*.43+q.w*50.),sin(t*.37+q.w*70.));
 vec4 n=mix(na,nb,e);float T=mix(a.w,b.w,e);vec3 N=M*n.xyz;float u=length(n.xyz);
 vec3 v=C+M*p*r;float z=1.+v.z;if(z<.04){gl_Position=vec4(2,2,2,1);gl_PointSize=0.;c=vec4(0);return;}
 vec2 x=O+v.xy*s/z;gl_Position=vec4(x/R*vec2(2,-2)+vec2(-1,1),0,1);
 gl_PointSize=clamp(q.y*k/z,1.15,k*4.5);
 float dos=mix(smoothstep(.25,-.15,N.z),1.,n.w)*.88+.12,li=.3+1.15*pow(1.-min(1.,abs(N.z)),1.5)+.45*max(0.,-N.y);
 float L=mix(1.,dos*li,u)*(.72+.28*sin(t*(.5+q.w*1.6)+q.z*80.))*smoothstep(.04,.35,z);
 vec3 col=mix(A,B,clamp(T,0.,1.));col=mix(col,vec3(1,.97,.9),clamp((T-1.)*.55,0.,1.));col=mix(col,vec3(1),step(.97,q.z)*.6);
 c=vec4(col*(.5+.6*T),1)*g*L;}`,
 `in vec4 c;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;o=c*(exp(-d*d*4.5)-.011);}`);
 const pAstre=mk(`uniform vec2 R,C;uniform float r;out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec2 x=C+v*r;gl_Position=vec4(x/R*vec2(2,-2)+vec2(-1,1),0,1);}`,
 `in vec2 v;out vec4 o;uniform vec3 A;uniform float g,b,t,m;${bruit}
 void main(){float d=length(v);if(d>1.)discard;float f=(1.-d)*(1.-d);
 if(m<.5){o=vec4(A*g*f*f,1);return;}
 float w=.0016/(abs(v.x)*abs(v.y)*9.+.0022)*f*f;vec3 c=A*(f*f*f*.9+w*.55)+vec3(1)*smoothstep(.085,.03,d)*(1.-b);
 if(b>.01){float e=.27,q=sqrt(max(0.,1.-d*d/e/e)),a=atan(v.y,v.x+1e-5);vec2 s=v/(.35+q)*3.2;float n1=fbm(s*2.+vec2(t*.05,0)),n2=fbm(s*3.+n1*2.-t*.07);
 vec3 V=A*A*A;vec3 sol=mix(V*.75,mix(A,vec3(1),.35),smoothstep(.25,.75,n2))*(.75+.5*q)+vec3(1)*smoothstep(.62,.8,n2)*.5+A*pow(1.-q,3.);float di=smoothstep(e,e-.008,d);
 float ray=fbm(vec2(cos(a),sin(a))*2.6+d*1.5-t*.1);c=mix(c,mix(A*(f*f*f*1.3+exp(-(d-e)*11.)*.95*(.25+1.1*ray))+c*.25,sol,di),b);}
 o=vec4(c*g,1);}`);
 const vide=gl.createVertexArray(),tex=gl.createTexture();
 {const n=768;gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT],[gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  gl.viewport(0,0,n,n);gl.bindVertexArray(vide);gl.useProgram(pNeb.p);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 gl.blendFunc(gl.ONE,gl.ONE);
 let D=1,W=1,H=1;
 const N=[44000,16000,8000,1500];
 const nL=1500,vaL=gl.createVertexArray();{const q=new Float32Array(nL*4);for(let i=0;i<nL;i++){let p;do p=[0,0,0].map(()=>Math.random()*2-1);while(Math.hypot(...p)>1||Math.hypot(...p)<.25);q.set([...p,Math.random()],i*4)}gl.bindVertexArray(vaL);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,q,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0)}
 let K; // caméra de l'image en cours : {M, O:[x,y], S}
 const camera=(u)=>{gl.uniformMatrix3fv(u.M,false,K.M);gl.uniform2f(u.R,W*D,H*D);gl.uniform2f(u.O,K.O[0]*D,K.O[1]*D)};
 return{
  taille(w,h){D=Math.min(devicePixelRatio||1,w*h>1.6e6?1.25:1.75);W=w;H=h;cv.width=w*D;cv.height=h*D},
  poussiere(o,c){ // crée ou change la forme d'un nuage
   volume(c);o.fin=!!c.animal;const n=N[o.niv],b=new Float32Array(n*8),de=c.n>=n&&c.animal?0:Math.random()*c.n|0,flou=c.animal?.0015:o.niv===3?.008:.012;
   for(let i=0;i<n;i++){const j=(de+i)%c.n*8;for(let k=0;k<8;k++)b[i*8+k]=c.d[j+k];const h=!c.animal&&c.nom!=='spirale'&&i%14===0?.12:flou;for(let k=0;k<3;k++)b[i*8+k]+=gauss()*h}
   const tourne=c.nom==='spirale'&&o.niv<3?1:0;let u=o.nuage;
   if(!u){u=o.nuage={n,va:gl.createVertexArray(),ba:gl.createBuffer(),bb:gl.createBuffer(),debut:-9,ta:tourne};
    const q=new Float32Array(n*4);for(let i=0;i<n;i++){q[i*4]=gauss();q[i*4+1]=.55+Math.random()**7*2.6;q[i*4+2]=Math.random();q[i*4+3]=Math.random()}
    gl.bindVertexArray(u.va);[[u.ba,b],[u.bb,b]].forEach(([x,d],i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,x);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);for(const k of[0,1]){gl.enableVertexAttribArray(i*2+k);gl.vertexAttribPointer(i*2+k,4,gl.FLOAT,false,32,k*16)}});
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,q,gl.STATIC_DRAW);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.FLOAT,false,0,0)}
   else{gl.bindBuffer(gl.ARRAY_BUFFER,u.ba);gl.bufferData(gl.ARRAY_BUFFER,u.d,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,u.bb);gl.bufferData(gl.ARRAY_BUFFER,b,gl.DYNAMIC_DRAW);u.ta=u.tb;u.debut=performance.now()/1e3}
   u.d=b;u.tb=tourne},
  ciel(k,t,z,m,g){K=k;gl.viewport(0,0,cv.width,cv.height);gl.disable(gl.BLEND);gl.bindVertexArray(vide);let{p,u}=pCiel;gl.useProgram(p);gl.uniformMatrix3fv(u.M,false,K.M);gl.uniform2f(u.O,K.O[0]/W,K.O[1]/H);gl.uniform1f(u.e,1.6);gl.uniform1f(u.f,W/H);gl.uniform1f(u.g,g);gl.uniform1f(u.t,t);gl.uniform3fv(u.A,m[0]);gl.uniform3fv(u.B,m[1]);gl.uniform3fv(u.C,m[2]);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.BLEND);
   ({p,u}=pLoin);gl.useProgram(p);gl.bindVertexArray(vaL);camera(u);gl.uniform1f(u.S,K.S*D);gl.uniform1f(u.k,D);gl.uniform1f(u.t,t);
   for(let i=0;i<4;i++){const l=((i/4+z*.13)%1+1)%1;gl.uniform1f(u.r,40*Math.pow(.03,1-l)**1);gl.uniform1f(u.g,Math.sin(l*Math.PI)*(.55+g*.6));gl.drawArrays(gl.POINTS,0,nL)}},
  nuage(o,C,r,px,a,A,B,t,calme){const k=o.nuage,{p,u}=pPous;gl.useProgram(p);gl.bindVertexArray(k.va);camera(u);gl.uniform3fv(u.C,C);gl.uniform1f(u.s,K.S*D);
   const s=calme?0:t*.022;gl.uniform2f(u.S,s*k.ta,s*k.tb);gl.uniform1f(u.r,r);gl.uniform1f(u.m,calme?1:Math.min(1,(performance.now()/1e3-k.debut)/2.2));gl.uniform1f(u.t,calme?0:t);
   gl.uniform1f(u.k,D*Math.min(5,1.35+Math.pow(px/300,.6)*.95)*(o.fin?.8:1));gl.uniform1f(u.g,a);gl.uniform3fv(u.A,A);gl.uniform3fv(u.B,B);
   gl.drawArrays(gl.POINTS,0,Math.min(k.n,Math.ceil(300+px*px*(o.fin?1.2:.32))))},
  astre(x,y,r,A,g,b,t,m){const{p,u}=pAstre;gl.useProgram(p);gl.bindVertexArray(vide);gl.uniform2f(u.R,W*D,H*D);gl.uniform2f(u.C,x*D,y*D);gl.uniform1f(u.r,r*D);gl.uniform3fv(u.A,A);gl.uniform1f(u.g,g);gl.uniform1f(u.b,b);gl.uniform1f(u.t,t);gl.uniform1f(u.m,m);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 }})();
