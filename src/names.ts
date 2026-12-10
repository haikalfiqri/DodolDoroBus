/**
 * Species, stage and skill names in the player's language, loaded once from /api/names.
 * The server translates them with the same table it uses for the map and battles,
 * so a name reads the same on every screen. Switching language reloads the page, which clears this.
 */
import { api, type Names } from './api'

let cache: Promise<Names> | null = null
export function names(): Promise<Names> {
  cache ??= api.names().catch((e) => { cache = null; throw e })
  return cache
}
