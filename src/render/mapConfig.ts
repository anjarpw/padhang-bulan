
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

/** A walkable bridge or pier. It runs west to east, in units. */
export type Deck = {
    x: number, z: number, w: number, d: number
    level: number // of both ends
    top?: number // the level in the middle; left out, the deck is flat and stands on legs
}

export type ObjectDescription = {
    source: SourceFile | Func
    types: "determined-single"
    transform: number[][] // 4x4, row by row, so the object could be rotated, sheared, translated. In units, y is up    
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

}

export type MapConfig = {
    name: string
    zoning: SourceFile
    elevation: SourceFile
    waterLevel?: SourceFile // greys like elevation; left out, water is at sea level
    base?: number // the height in units that grey 64 stands for in the height images; left out, 0
    Objects: ObjectDescription[]
    decks?: Deck[]
}

export type MapConfigTransition = {
    from: MapConfig
    to: MapConfig
    translationShift: {
        x: number, y:  number, z: number
    }
}