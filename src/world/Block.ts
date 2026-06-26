export enum BlockType {
    AIR = 0,
    DIRT = 1,
    GRASS = 2,
    STONE = 3,
    WOOD = 4,
    LEAVES = 5,
    WATER = 6,
    COAL_ORE = 7,
    IRON_ORE = 8,
    GOLD_ORE = 9,
    DIAMOND_ORE = 10,
    COBBLESTONE = 11,
    PLANKS = 12,
    GLASS = 13,
    SAND = 14,
    GRAVEL = 15,
    BEDROCK = 16
}

export interface Block {
    type: BlockType;
}
