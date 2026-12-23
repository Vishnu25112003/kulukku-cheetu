import { RepeatWrapping, SRGBColorSpace, TextureLoader, type Texture } from 'three'
import { HANDMADE_PAPER_URL } from '../../utils/paperTexture'

let texture: Texture | null = null

/**
 * The handmade cotton-paper texture (fibres and flecks), multiplied by each paper's tint.
 * Loaded once without suspending, so papers can appear before it arrives and pick it up after.
 */
export function paperFibreTexture() {
  if (texture) return texture
  texture = new TextureLoader().load(HANDMADE_PAPER_URL)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  // a chit face shows about a third of the sheet, so fibres read at a believable size
  texture.repeat.set(0.35, 0.35)
  return texture
}
