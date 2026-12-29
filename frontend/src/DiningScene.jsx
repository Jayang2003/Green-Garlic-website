import React, { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { Vector3 } from 'three';

function Table({position, number, onSelect}) {
  return <group position={position} onClick={e=>{e.stopPropagation();onSelect(number)}}>
    <mesh position={[0,.74,0]} castShadow receiveShadow><cylinderGeometry args={[.7,.7,.13,48]}/><meshStandardMaterial color="#fffdf9" roughness={.32}/></mesh>
    <mesh position={[0,.38,0]} castShadow><cylinderGeometry args={[.1,.13,.68,20]}/><meshStandardMaterial color="#b8975a" metalness={.55} roughness={.35}/></mesh>
    <mesh position={[0,.06,0]}><cylinderGeometry args={[.4,.4,.08,32]}/><meshStandardMaterial color="#c5a56a" metalness={.45}/></mesh>
    {[-1,1].map((x,i)=><group key={x} position={[x*.94,0,.05]} rotation={[0,x*.14,0]}>
      <mesh position={[0,.44,0]} castShadow><boxGeometry args={[.48,.09,.48]}/><meshStandardMaterial color="#7d9275" roughness={.6}/></mesh>
      <mesh position={[0,.72,-.18]} castShadow><boxGeometry args={[.48,.52,.07]}/><meshStandardMaterial color="#7d9275" roughness={.6}/></mesh>
      {[[-.18,.2,-.12],[.18,.2,-.12],[-.18,.2,.17],[.18,.2,.17]].map((p,j)=><mesh key={j} position={p}><cylinderGeometry args={[.025,.025,.4,8]}/><meshStandardMaterial color="#b8975a"/></mesh>)}
    </group>)}
    <mesh position={[0,1.05,0]}><sphereGeometry args={[.08,16,16]}/><meshBasicMaterial color="#b8975a"/></mesh>
  </group>;
}

function CameraRig({selected}) {
  const {camera}=useThree();const target=useRef(new Vector3(0,1.2,-1.2));const position=useRef(new Vector3(0,3.4,8.2));
  useFrame((_,delta)=>{
    const views={1:[-2.25,2.45,3.8],2:[2.2,2.45,3.8],3:[0,2.5,2.5]};
    const pos=selected?views[selected]:[0,3.4,8.2];
    position.current.lerp(new Vector3(...pos),Math.min(1,delta*1.4));
    target.current.lerp(new Vector3(...(selected?{1:[-2.25,1,-.5],2:[2.2,1,-.4],3:[0,1,-2]}[selected]:[0,1.2,-1.2])),Math.min(1,delta*1.4));
    camera.position.copy(position.current);camera.lookAt(target.current);
  });
  return null;
}

function Scene({onSelect,selected}) {
  return <>
    <color attach="background" args={['#f5f1e8']}/>
    <ambientLight intensity={1.2}/><directionalLight position={[-4,7,3]} intensity={2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024}/>
    <CameraRig selected={selected}/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.04,0]} receiveShadow><planeGeometry args={[16,15]}/><meshStandardMaterial color="#b88c62" roughness={.76}/></mesh>
    <mesh position={[0,2.3,-3.3]}><boxGeometry args={[12,4.8,.18]}/><meshStandardMaterial color="#f6f1e8" roughness={.9}/></mesh>
    {[-4.4,-1.5,1.5,4.4].map((x,i)=><group key={x} position={[x,2,-3.18]}>
      <mesh><boxGeometry args={[1.65,3.5,.06]}/><meshStandardMaterial color="#d2d8c6"/></mesh>
      <mesh position={[0,.95,.05]}><boxGeometry args={[1.8,1.65,.06]}/><meshStandardMaterial color="#d2d8c6"/></mesh>
      <mesh position={[0,1.76,.05]}><torusGeometry args={[.82,.08,10,32,Math.PI]}/><meshStandardMaterial color="#fffdf9"/></mesh>
      <mesh position={[0,1.7,.08]}><boxGeometry args={[1.75,.08,.08]}/><meshStandardMaterial color="#fffdf9"/></mesh>
      <mesh position={[0,-.02,.08]}><boxGeometry args={[1.75,.08,.08]}/><meshStandardMaterial color="#fffdf9"/></mesh>
    </group>)}
    <Table position={[-2.25,0,.2]} number={1} onSelect={onSelect}/><Table position={[2.2,0,.3]} number={2} onSelect={onSelect}/><Table position={[0,0,-1.9]} number={3} onSelect={onSelect}/>
    <mesh position={[-4,.9,-1.5]}><cylinderGeometry args={[.45,.5,1.7,14]}/><meshStandardMaterial color="#78916e"/></mesh>
    <mesh position={[4,.9,-1.5]}><cylinderGeometry args={[.45,.5,1.7,14]}/><meshStandardMaterial color="#78916e"/></mesh>
    <ContactShadows position={[0,.01,0]} opacity={.25} scale={12} blur={2.5} far={4}/>
  </>;
}

export default function DiningScene({onSelect,selected}) {
  return <Canvas shadows camera={{position:[0,3.4,8.2],fov:43}} dpr={[1,1.5]} gl={{antialias:true,alpha:false}} aria-label="Illustrated 3D view of the dining room">
    <Scene onSelect={onSelect} selected={selected}/>
  </Canvas>;
}
