import * as THREE from "three"
import {DRACOLoader} from "three/addons/loaders/DRACOLoader.js"
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js"
import {OrbitControls} from "three/addons/controls/OrbitControls.js"
import {GUI} from "three/addons/libs/lil-gui.module.min.js"
import { build_world } from "./scene.js"

function load_models(assets, callback) {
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
const timer = new THREE.Timer()
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
document.body.appendChild(renderer.domElement)
const camera = new THREE.PerspectiveCamera(25, window.innerWidth / window.innerHeight)
const controls = new OrbitControls(camera, renderer.domElement)
camera.position.set(-20, 20, 20)
controls.target.set(0, 2, 0)
controls.update()

function show_ui(lights) {
    const gui = new GUI()
    Object.entries(lights).forEach(([name, group]) => {
        const settings = {color: `#${group.children[0].color.getHexString()}`}
        gui.addFolder(name).addColor(settings, "color").onChange((value) => {group.children.forEach(light => {light.color.set(value)})})
    })
}

load_models(["chairModel.glb", "lampModel.glb", "macScreenModel.glb", "pcScreenModel.glb", "roomTexture.jpg", "woodTexture.jpg", "roomModel.glb"], (models) => {
    const scene = new THREE.Scene()
    scene.add(camera)
    let {lights, lantern} = build_world(scene, models)
    show_ui(lights)
    renderer.setAnimationLoop(() => {
        timer.update()
        const elapsedTime = timer.getElapsed()
        lantern.position.x = Math.sin(elapsedTime) * 0.025 - 0.0125
        renderer.render(scene, camera)
    })
})
