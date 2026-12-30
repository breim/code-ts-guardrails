import * as THREE from 'three'

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100)
const renderer = new THREE.WebGLRenderer()
const ship = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshNormalMaterial())

scene.add(ship)
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

function animate() {
  const velocity = new THREE.Vector3(0.01, 0, 0)
  ship.position.add(velocity)
  renderer.render(scene, camera)
}

renderer.setAnimationLoop(animate)
