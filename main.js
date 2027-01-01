import * as THREE from "three"
import {DRACOLoader} from "three/addons/loaders/DRACOLoader.js"
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js"
import {OrbitControls} from "three/addons/controls/OrbitControls.js"
import {GUI} from "three/addons/libs/lil-gui.module.min.js"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

function load_resources(assets, callback) {
    const texture_loader = new THREE.TextureLoader()
    const draco_loader = new DRACOLoader()
    draco_loader.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.9/")
    const gltf_loader = new GLTFLoader()
    gltf_loader.setDRACOLoader(draco_loader)
    let loaded = {}

    function load_next() {
        if (Object.keys(loaded).length >= assets.length) {
            callback(loaded)
            return
        }
        let name = assets[Object.keys(loaded).length]
        let loader = name.endsWith(".glb") ? gltf_loader : texture_loader
        loader.load("models/" + name, (value) => {
            loaded[name] = value
            load_next()
        })
    }

    load_next()
}

const renderer = new THREE.WebGLRenderer({antialias: true})
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(window.devicePixelRatio)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
document.body.appendChild(renderer.domElement)
const camera = new THREE.PerspectiveCamera(25, window.innerWidth / window.innerHeight)
const controls = new OrbitControls(camera, renderer.domElement)
camera.position.set(-20, 20, 20)
controls.target.set(0, 2, 0)
controls.update()

function add_model(scene, resources, key, material) {
    const model = resources[key].scene.children[0]
    model.traverse((mesh) => {
        mesh.material = material
        mesh.receiveShadow = true
    })
    scene.add(model)
}

function build_world(scene, resources) {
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

function show_ui(lights) {
    const gui = new GUI()
    Object.entries(lights).forEach(([name, group]) => {
        const settings = {color: `#${group.children[0].color.getHexString()}`}
        gui.addFolder(name).addColor(settings, "color").onChange((value) => {group.children.forEach(light => {light.color.set(value)})})
    })
    const audio = document.getElementById("backgroundMusic")
    const musicSettings = {enabled: false}
    gui.add(musicSettings, "enabled").name("backgroundMusic").onChange((enabled) => {if (enabled) {audio.play().catch(console.error)} else {audio.pause()}})
}

load_resources(["chairModel.glb", "lampModel.glb", "macScreenModel.glb", "pcScreenModel.glb", "roomTexture.jpg", "woodTexture.jpg", "roomModel.glb"], (resources) => {
    const scene = new THREE.Scene()
    scene.add(camera)
    let {lights, lantern} = build_world(scene, resources)
    show_ui(lights)
    let frame = 0
    renderer.setAnimationLoop(() => {
        frame += 1
        if (frame % 20 == 0) {
            lantern.position.x += Math.sin(frame) / 100
            lantern.position.z += Math.cos(frame) / 100
        }
        renderer.render(scene, camera)
    })
})
