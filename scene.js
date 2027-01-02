import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"
import {GUI} from "three/addons/libs/lil-gui.module.min.js"

function add_lantern(scene, woodTexture) {
    const color = new THREE.Color("PapayaWhip")
    const lantern = new THREE.Group()
    const wood = new THREE.MeshStandardMaterial({map: woodTexture})
    const bottom = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.075, 1), wood)
    bottom.castShadow = true
    const left = new THREE.Mesh(new RoundedBoxGeometry(0.2, 1, 0.075), wood)
    left.position.y = 0.5
    left.position.z = 0.5
    left.castShadow = true
    const right = new THREE.Mesh(new RoundedBoxGeometry(0.2, 1, 0.075), wood)
    right.position.y = 0.5
    right.position.z = -0.5
    right.castShadow = true
    const top = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.075, 1), wood)
    top.position.y = 1
    const light = new THREE.PointLight(color, 10)
    light.position.y = 0.5
    light.castShadow = true
    const box = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.9, 0.6), new THREE.MeshBasicMaterial({color}))
    box.position.y = 0.5
    lantern.add(bottom, left, right, top, light, box)
    lantern.position.set(1, 1.03, 2.3)
    scene.add(lantern)
    return light
}

function add_model(scene, resources, key, material) {
    const model = resources[key].scene.children[0]
    model.traverse((mesh) => {
        mesh.material = material
        mesh.receiveShadow = true
    })
    scene.add(model)
}

export function build_world(scene, resources) {
    const roomTexture = resources["roomTexture.jpg"]
    roomTexture.flipY = false
    const roomMaterial = new THREE.MeshStandardMaterial({map: roomTexture})
    roomTexture.colorSpace = THREE.SRGBColorSpace
    add_model(scene, resources, "roomModel.glb", roomMaterial)
    add_model(scene, resources, "chairModel.glb", roomMaterial)
    add_model(scene, resources, "lampModel.glb", new THREE.MeshBasicMaterial({color: "white"}))
    add_model(scene, resources, "pcScreenModel.glb", new THREE.MeshBasicMaterial({color: "black"}))
    add_model(scene, resources, "macScreenModel.glb", new THREE.MeshBasicMaterial({color: "black"}))
    const light = new THREE.AmbientLight(new THREE.Color("white"))
    scene.add(light)
    const pcLights = new THREE.Group()
    for (let i = 0; i < 2; i++) {
        let blueLight = new THREE.PointLight(new THREE.Color("CornflowerBlue"), 30)
        blueLight.position.set(-0.3 + (i * 1.2), 3.4, -5)
        pcLights.add(blueLight)
    }
    scene.add(pcLights)
    const deskLights = new THREE.Group()
    for (let i = 0; i < 3; i++) {
        let orangeLight = new THREE.PointLight(new THREE.Color("GoldenRod"), 20)
        orangeLight.position.set(-1 + (i * 1.5), 2, -5)
        deskLights.add(orangeLight)
    }
    scene.add(deskLights)
    const tvLights = new THREE.Group()
    for (let i = 0; i < 4; i++) {
        let pinkLight = new THREE.PointLight(new THREE.Color("HotPink"), 20)
        pinkLight.position.set(4.35, 3.2, 0.4 + (i * 0.95))
        tvLights.add(pinkLight)
    }
    scene.add(tvLights)
    const lantern = add_lantern(scene, resources["woodTexture.jpg"])
    return {lights: {pcLights, deskLights, tvLights}, lantern}
}

export function show_ui(lights) {
    const gui = new GUI()
    Object.entries(lights).forEach(([name, group]) => {
        const settings = {color: `#${group.children[0].color.getHexString()}`}
        gui.addFolder(name).addColor(settings, "color").onChange((value) => {group.children.forEach(light => {light.color.set(value)})})
    })
}
