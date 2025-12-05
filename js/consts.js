const buildingLevels = [
    0,      // placeholder para nivel 0
    5,      // nivel 1
    8,      // nivel 2
    11,     // nivel 3
    17,     // nivel 4
    25,     // nivel 5
    38,     // nivel 6
    57,     // nivel 7
    85,     // nivel 8
    128,    // nivel 9
    192,    // nivel 10
    288,    // nivel 11
    432,    // nivel 12
    649,    // nivel 13
    973,    // nivel 14
    1460,   // nivel 15
    2189,   // nivel 16
    3284,   // nivel 17
    4926,   // nivel 18
    7389,   // nivel 19
    11084,  // nivel 20
    16626,  // nivel 21
    24939,  // nivel 22
    37409,  // nivel 23
    56114,  // nivel 24
    84171,  // nivel 25
    126256, // nivel 26
    189384, // nivel 27
    284076, // nivel 28
    426113, // nivel 29
    639170  // nivel 30
];

const populationLevels = [
5, // Level1
11, // Level2
16, // Level3
27, // Level4
43, // Level5
70, // Level6
113, // Level7
183, // Level8
296, // Level9
479, // Level10
775, // Level11
1254, // Level12
2029, // Level13
3283, // Level14
5312, // Level15
8595, // Level16
13907, // Level17
22502, // Level18
36409, // Level19
58911, // Level20
95320, // Level21
154231, // Level22
249551, // Level23
403782, // Level24
653333  // Level25
];

const stateTemplate = {
    hour: 0,
    pp: 0,
    population: {
        level: 0
    },
    hydroFarm: {
        level: 0
    },
    roboticFactory: {
        level: 0
    },
    raceGrowthBonus: 0,
    raceProdBonus: 0,
    prioritizeFarm: true,
    useOptimal: false
};