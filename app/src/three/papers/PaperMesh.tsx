import { PAPER_SIZE } from '../machine/constants'
import { paperFibreTexture } from './paperFibre'

const [W, H, D] = PAPER_SIZE
const LEAF = 0.008 // thickness of one layer of handmade paper
const OPEN = 0.32 // radians each leaf opens from the fold

/**
 * A folded chit of handmade paper: two thin leaves joined at the fold along the top edge and sprung
 * slightly open, like a note folded in half. It fits inside the physics box (PAPER_SIZE).
 */
export function PaperMesh({ color, simple = false }: { color: string; simple?: boolean }) {
  const material = (
    <meshStandardMaterial color={color} map={paperFibreTexture()} roughness={0.95} metalness={0} />
  )
  if (simple)
    return (
      <mesh castShadow receiveShadow>
        <boxGeometry args={[W, H, D * 0.5]} />
        {material}
      </mesh>
    )
  // leaves hang down from the fold; keep the open ends inside the box depth
  const angle = Math.min(OPEN, Math.asin((D / 2 - LEAF) / H))
  return (
    <group position={[0, H / 2, 0]}>
      {[1, -1].map((side) => (
        <group key={side} rotation={[side * angle, 0, 0]}>
          <mesh position={[0, -H / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[W, H, LEAF]} />
            {material}
          </mesh>
        </group>
      ))}
      {/* the rounded fold itself */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[LEAF * 0.9, LEAF * 0.9, W, 8, 1, true]} />
        {material}
      </mesh>
    </group>
  )
}
