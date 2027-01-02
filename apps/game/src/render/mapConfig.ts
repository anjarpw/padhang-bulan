import type { Crossing } from '../world/drawn'
import type { Pasture } from '../world/pasture'

export type SourceFile = {
    path: string
    type: string // 'glb', 'gif', 
    nodes?: string[] // the models in the file to use; one is picked for each place
}
export type Rectangle = {
    x1: number,
    x2: number,
    y1: number,
    y2: number
}

type Func = () => object

/** A walkable bridge or pier, `length` along it and `width` across, in units. */
export type Deck = {
    id?: string // its name in a saved config
    length: number, width: number
    transform: number[][] // places its middle and turns it about y in steps of 45°; y is the height of its ends
    onBanks?: boolean // each end rests on the ground there, with y on top of that
    bare?: boolean // a platform, without guardrails
    rise?: number // the levels its middle arches above its ends; left out, it is flat and stands on legs
    ramp?: number // the share of its length each end of the arch climbs over; left out, a half, a round arch
    // what may not be within the box of its length and width, with commas: grass, rock, gravel, tree, bush, puddle
    excludes?: string
}

/** Where an object that follows a line lies: by its own places, or along a guide line of the map. */
type Along = { path: [number, number][] /* in the game's tiles */ } | { pathRefOnMap: string /* the id of a guide line drawn on the polygon's map */ }

export type ObjectDescription = { id?: string } & ({ // id: its name in a saved config
    source: SourceFile | Func
    types: "determined-single"
    transform: number[][] // 4x4, row by row, so the object could be rotated, sheared, translated. In units, y is up    
    to?: string // a house one can walk into: the area behind its door
} | 
{
    sources: (SourceFile | Func)[] // randomly chosen if the results is greater that the probability of Seeding
    types: "random-many"
    probabilityOfSeeding: number  // 0-1, applies to white area of gif
    area: SourceFile // gif black/white defining where it can be put randomly    
} | {
    source: (SourceFile | Func)
    types: "determined-many"
    area: SourceFile // gif black/white defining where it should be put, typically just plenty of single white dots     

} | {
    source: (SourceFile | Func)
    types: "follow-path"
} & Along | {
    types: "stepping-stones" // a path of flat stones, with nothing growing or standing on it
    width: number // tiles from side to side
} & Along | ({ types: "pasture" } & Pasture))

export type MapConfig = {
    name: string
    // the ground is either a zoning and an elevation image, or the map the terrain editor saves
    zoning?: SourceFile
    elevation?: SourceFile
    polygon?: SourceFile // svg; its heights carry the objects, so the y of their transforms is not used
    waterLevel?: SourceFile // greys like elevation; left out, water is at sea level
    base?: number // the height in units that grey 64 stands for in the height images; left out, 0
    Objects: ObjectDescription[]
    saved?: SourceFile // json; a MapConfig kept beside the map, whose fields replace these
    decks?: Deck[]
    bridge?: (at: Crossing) => Deck // one is built over each place where water cuts a road of the polygon
}

export type MapConfigTransition = {
    from: MapConfig
    to: MapConfig
    translationShift: {
        x: number, y:  number, z: number
    }
}

export type RectFloorPlan = {
        type: string
        props: Record<string, any>
        rectangle: Rectangle
}

export type HouseModel = {
    foundations: RectFloorPlan[]
    rooms: RectFloorPlan[]
    roofs: RectFloorPlan[]
}
