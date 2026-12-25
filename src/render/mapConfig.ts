
type SourceFile = {
    path: string
    type: string // 'glb', 'gif', 
}
type Rectangle = {
    x1: number,
    x2: number,
    y1: number,
    y2: number
}

type Func = () => object

type ObjectDescription = {
    source: SourceFile | Func
    types: "determined-single"
    transform: number[][] // transform matrix 4x4 so object could be rotated, sheared, translated    
} & 
{
    sources: (SourceFile | Func)[] // randomly chosen if the results is greater that the probability of Seeding
    types: "random-many"
    probabilityOfSeeding: number  // 0-1, applies to white area of gif
    area: SourceFile // gif black/white defining where it can be put randomly    
} & {
    source: (SourceFile | Func)
    types: "determined-many"
    area: SourceFile // gif black/white defining where it should be put, typically just plenty of single white dots     

}

export type MapConfig = {
    name: string
    zoning: SourceFile
    elevation: SourceFile
    Objects: ObjectDescription[]
}

export type MapConfigTransition = {
    from: MapConfig
    to: MapConfig
    translationShift: {
        x: number, y:  number, z: number
    }
}