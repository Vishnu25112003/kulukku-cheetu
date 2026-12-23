// compress a rigged GLB for the app (keeps skin, morph and animations)
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { prune, dedup, quantize, meshopt, resample } from '@gltf-transform/functions'
import { MeshoptEncoder } from 'meshoptimizer'
const [input, output] = process.argv.slice(2)
await MeshoptEncoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
const doc = await io.read(input)
await doc.transform(dedup(), resample(), prune({ keepAttributes: true }), quantize(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }))
const root = doc.getRoot()
console.log(output, 'anims', root.listAnimations().map((a) => a.getName()).join(','), 'skins', root.listSkins().length, 'targets', root.listMeshes()[0].listPrimitives()[0].listTargets().length, 'names', JSON.stringify(root.listMeshes()[0].getExtras()))
await io.write(output, doc)
