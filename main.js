import * as THREE from "three"
import {DRACOLoader} from "three/addons/loaders/DRACOLoader.js"
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js"
import {OrbitControls} from "three/addons/controls/OrbitControls.js"

function load_resources(assets, callback) {
    const texture_loader = new THREE.TextureLoader()
    const draco_loader = new DRACOLoader()
    draco_loader.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/")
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
document.body.appendChild(renderer.domElement)
const camera = new THREE.PerspectiveCamera(25, window.innerWidth / window.innerHeight)
const controls = new OrbitControls(camera, renderer.domElement)
camera.position.set(-20, 20, 20)
controls.target.set(0, 2, 0)
controls.update()

function add_model(scene, resources, key, material) {
    const model = resources[key].scene.children[0]
    model.traverse((mesh) => mesh.material = material)
    scene.add(model)
}

function build_world(scene, resources) {
    const roomTexture = resources["roomTexture.jpg"]
    roomTexture.flipY = false
    const roomMaterial = new THREE.MeshStandardMaterial({map: roomTexture});
    roomTexture.colorSpace = THREE.SRGBColorSpace;
    add_model(scene, resources, "roomModel.glb", roomMaterial)
    add_model(scene, resources, "chairModel.glb", roomMaterial)
    add_model(scene, resources, "lampModel.glb", new THREE.MeshBasicMaterial({color: "white"}))
    add_model(scene, resources, "pcScreenModel.glb", new THREE.MeshBasicMaterial({color: "black"}))
    add_model(scene, resources, "macScreenModel.glb", new THREE.MeshBasicMaterial({color: "black"}))

    const light = new THREE.AmbientLight(new THREE.Color("white"));
    scene.add(light);

    const blueLight = new THREE.PointLight(new THREE.Color("CornflowerBlue"), 40);
    blueLight.position.set(0.15, 3.5, -4.9);
    scene.add(blueLight);

    const orangeLight1 = new THREE.PointLight(new THREE.Color("GoldenRod"), 20);
    orangeLight1.position.set(-0.85, 2, -4.9);
    scene.add(orangeLight1);

    const orangeLight2 = new THREE.PointLight(new THREE.Color("GoldenRod"), 20);
    orangeLight2.position.set(1.15, 2, -4.9);
    scene.add(orangeLight2);

    const pinkLight1 = new THREE.PointLight(new THREE.Color("HotPink"), 20);
    pinkLight1.position.set(4.35, 3.2, 0.1);
    scene.add(pinkLight1);

    const pinkLight2 = new THREE.PointLight(new THREE.Color("HotPink"), 20);
    pinkLight2.position.set(4.35, 3.2, 1.75);
    scene.add(pinkLight2);

    const pinkLight3 = new THREE.PointLight(new THREE.Color("HotPink"), 20);
    pinkLight3.position.set(4.35, 3.2, 3.4);
    scene.add(pinkLight3);
}

load_resources(["chairModel.glb", "lampModel.glb", "macScreenModel.glb", "pcScreenModel.glb", "roomTexture.jpg", "roomModel.glb"], (resources) => {
    const scene = new THREE.Scene()
    scene.add(camera)
    build_world(scene, resources)
    renderer.setAnimationLoop(() => renderer.render(scene, camera))
})
