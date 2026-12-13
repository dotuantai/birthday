// The island and the close-up share the same paper, ribbon and flower meshes.
function createBouquet({group, mesh, ball, cord, cylinder, charm}) {
  const root = new THREE.Group();
  const tau = 2 * Math.PI;
  const ivory = 0xfff6d7, ribbon = 0xe54776;
  const heads = [];
  const colors = [
    [0xff6c92, 0xffbac1], [0xffb32b, 0xffe481], [0xff90bd, 0xffcadf],
    [0xb289ed, 0xe5c7ff], [0xffecd1, 0xfffdf8]
  ];
  const placements = [
    [-1.02,1.26,-.05,-.32], [0,1.76,-.21,0], [1.04,1.23,0,.28],
    [-.53,.63,.50,-.13], [.53,.62,.53,.15]
  ];

  // Folded paper forms an open cone. Its back edge rises around the flowers.
  const paper = new THREE.BufferGeometry();
  const vertices=[], indices=[], trim=[];
  for(let i=0;i<=96;i++){
    const a=tau*i/96;
    const front=Math.cos(a);
    const fold=.047*Math.cos(12*a);
    const height=.69-.76*front+.14*Math.cos(6*a);
    const edge=[Math.sin(a)*(1.46+fold),height,front*(.78+fold)];
    trim.push(edge);
    vertices.push(.28*Math.sin(a),-1.59,.18*front,
                  .235*Math.sin(a),-1.04,.18*front, ...edge);
    if(i>0){
      const n=i*3;
      indices.push(n-3,n,n+1,n-3,n+1,n-2,n-2,n+1,n+2,n-2,n+2,n-1);
    }
  }
  paper.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  paper.setIndex(indices);
  paper.computeVertexNormals();
  mesh(root,paper,new THREE.MeshStandardMaterial({color:0xffb1c7,side:THREE.DoubleSide,roughness:.85}));
  cord(root,ivory,trim,.03);
  for(const side of [-1,1]){
    const flap=new THREE.BufferGeometry();
    flap.setAttribute('position',new THREE.Float32BufferAttribute([
      -.18*side,-1.08,.28, 1.46*side,.62,.32, .99*side,.42,.89, -.64*side,-.07,.88
    ],3));
    flap.setIndex([0,1,2,0,2,3]);flap.computeVertexNormals();
    mesh(root,flap,new THREE.MeshStandardMaterial({color:side===1?0xffc8d7:0xffe9d2,side:THREE.DoubleSide}));
    cord(root,ivory,[[-.65*side,-.07,.89],[.39*side,.251,.899],[.99*side,.42,.90],[1.46*side,.62,.32]],.019);
    cord(root,ribbon,[[0,-1.03,.26],[.43*side,-.77,.39],[.64*side,-.84,.40],
      [.52*side,-1.05,.41],[0,-1.03,.26]],.078,1);
    cord(root,ribbon,[[0,-1.03,.26],[.28*side,-1.34,.42],[.48*side,-1.62,.22]],.066,1);
  }
  cylinder(root,ribbon,0,-1.034,0,.274,.16,.34,1);
  charm(root,'heart',0xffb93d,0,-1.029,.406,.17,2);

  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const a=.32+i*.42;
      const leaf=group(root,side*1.39*Math.sin(a),.79+1.09*Math.cos(a),-.23);
      leaf.rotation.z=-side*a;
      ball(leaf,i%2?0x40ae87:0x81d889,0,.15,0,.174,.43,.091);
      cord(leaf,0xc0ee9c,[[0,-.19,.059],[0,.104,.091],[0,.445,.071]],.012);
    }
    const sprig=group(root,side*.35,1.045,-.21);
    sprig.rotation.z=-side*.49;
    ball(sprig,0x6dcc99,0,.06,0,.18,.46,.098);
    cord(sprig,0xb9efac,[[0,-.35,.05],[0,.02,.10],[0,.4,.07]],.012);
    for(const [x,y] of [[1.39,.56],[.7,1.99],[1.54,1.55],[.57,1.43]]){
      const branch=group(root,x*side,y,.078);
      cord(branch,0x4db68c,[[0,0,0],[-.19*side,-.28,0],[-.5*side,-.52,-.12]],.02);
      for(let j=0;j<4;j++) {
        const a=tau*j/4;
        ball(branch,ivory,.09*Math.cos(a),.1*Math.sin(a),0,.079);
      }
      ball(branch,0xffac30,0,0,.07,.054);
    }
  }

  placements.forEach(([x,y,z,turn],index)=>{
    cord(root,0x379974,[[0,-.76,0],[x*.69,.25,z*.46],[x,y,z]],.047);
    const head=group(root,x,y,z);
    head.rotation.y=turn;
    head.rotation.x=-.15;
    const petals=[];
    for(let j=0;j<16;j++){
      const angle=tau*j/16;
      const inner=j%2===1;
      const axis=group(head,0,0,inner ? .07 : 0);
      axis.rotation.z=angle;
      const hinge=group(axis,0,.09,0);
      const r=inner ? .23 : .28;
      ball(hinge,colors[index][inner?1:0],0,r,0,.173,r,.105,1);
      petals.push(hinge);
    }
    ball(head,0xffb52c,0,0,.195,.218,.218,.145,1);
    for(let j=0;j<11;j++){
      const a=tau*j/11;
      ball(head,0xffdf68,.148*Math.sin(a),.148*Math.cos(a),.282,.036);
    }
    heads.push({head,petals});
  });

  function unfold(index,progress){
    const {head,petals}=heads[index];
    head.scale.setScalar(.8+.2*progress);
    petals.forEach((hinge,i)=>{
      const open=i%2===0 ? -.07 : .18;
      hinge.rotation.x=open+(1-progress)*(i%2===0 ? .98 : .85);
    });
  }
  heads.forEach((_,i)=>unfold(i,1));
  return {root,heads,unfold};
}
