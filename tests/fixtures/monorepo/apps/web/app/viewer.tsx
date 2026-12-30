'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'

function Lamp() {
  const mesh = useRef<THREE.Mesh>(null)
  useFrame(() => {
    mesh.current?.position.add(new THREE.Vector3(0.01, 0, 0))
  })
  return (
    <mesh ref={mesh}>
      <boxGeometry />
      <meshNormalMaterial />
    </mesh>
  )
}

export function Viewer() {
  return (
    <Canvas>
      <Lamp />
    </Canvas>
  )
}
