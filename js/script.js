// import { buildingLevels, populationLevels } from 'consts.js';

let state = {
    hydroFarm: { level: 5 },
    roboticFactory: { level: 3 },
    population: 12,
    populationGP: 0.00,    // progreso parcial
    pp: 500.00,
    acumulatedPP:0,
    raceBonus: -0.18,                               // malus para crecimiento de población
    raceProdBonus: 0.0,                             // bonus/malus para producción de PP
    prioritizeFarm: true,                           // true = prioriza el HydroFarm, false = Robotic
    optimal: true,                                  // true = usa todos los PP disponibles, 
                                                    //  false = sube 1 nivel por edificio
    simulationTime:24                                // Horas de ejecucion de la simulacion                                                    
};

// Producción de una HydroFarm por hora
function hydroFarmProduction(farm, raceGrowthBonus) 
{
    return farm.level * (1 + raceGrowthBonus);
}

// GP necesarios para siguiente nivel de población
function gpForNextPopulationLevel(level) 
{
    if(level >= populationLevels.length - 1) return 0;
    return populationLevels[level + 1.0] - populationLevels[level];
}

function getPopCost(level) 
{
    return populationLevels[level] || Infinity;
}

function processPopulationGrowth(state) {
    // 1. Calcular GP generados esta hora
    const baseGP = state.hydroFarm.level; 
    const bonus = 1 + (state.raceGrowthBonus / 100);
    const gpThisHour = baseGP * bonus;

    // 2. Aumentar población SOLO si llega al costo del siguiente nivel
    state.populationGP += gpThisHour;
    if (state.populationGP >= getPopCost(state.population.level + 1))
    {
        state.populationGP -= getPopCost(state.population+ 1);
        state.population++;        
    }
    return gpThisHour;
}



// Producción de PP por hora
function calculatePP(state) 
{
    // PP por hora = nivel de Robotic Factory + nivel de población
    // multiplicado por raceProdBonus
    const basePP = state.roboticFactory.level + state.population;
    return basePP * (1 + state.raceProdBonus);
}


function buildingProduction(building, isPopulation=false, raceBonus=0, raceProdBonus=0) 
{
    let base = buildingLevels[building.level];
    if(isPopulation) {
        // Para población solo se aplica raceBonus
        return base * (1 + raceBonus);
    }
    // Para PP de edificios, aplicamos raceProdBonus
    return base * (1 + raceProdBonus);
}

function investPP(state) 
{
    // Definir el orden según prioridad
    const buildings = state.prioritizeFarm
        ? ['hydroFarm', 'roboticFactory']
        : ['roboticFactory', 'hydroFarm'];

    for (let name of buildings) 
    {
        let building = state[name];

        if (state.optimal) 
        {
            // Subir niveles sucesivos mientras haya PP suficiente
            while (building.level < 30 && state.pp >= buildingLevels[building.level + 1]) 
            {
                state.pp -= buildingLevels[building.level + 1];
                building.level += 1;
            }
        } else {
            // Subir solo 1 nivel por iteración
            let nextLevel = building.level + 1;
            if (nextLevel <= 30 && state.pp >= buildingLevels[nextLevel]) {
                state.pp -= buildingLevels[nextLevel];
                building.level = nextLevel;
            }
        }
    }
}


function simulateHour(state) {
    // 1. Acumular GP de HydroFarm
    let gpThisHour = hydroFarmProduction(state.hydroFarm, state.raceBonus);
    console.log ("state.populationGP: "+state.populationGP);
    console.log ("gpThisHour: "+gpThisHour);
    state.populationGP += gpThisHour;

    // 2. Acumular PP según Robotic Factory + población y raceProdBonus
    let ppThisHour = calculatePP(state);
    state.pp += ppThisHour;

    // 3. Mejorar edificios con PP disponible según prioridad y optimal
    investPP(state);

    // 4. Subir niveles de población si se alcanza GP necesario
    let nextLevelGP = gpForNextPopulationLevel(state.population);
    while(state.populationGP >= nextLevelGP && nextLevelGP > 0) {
        state.populationGP -= nextLevelGP;
        state.population += 1;
        nextLevelGP = gpForNextPopulationLevel(state.population);
    }

    return {
        gpThisHour,
        ppThisHour,
        population: state.population,
        populationGP: state.populationGP,
        hydroFarm: state.hydroFarm.level,
        roboticFactory: state.roboticFactory.level,
        pp: state.pp
    };
}


function runSimulation(hours, state) {
    let results = [];
    for(let h = 1; h <= hours; h++) {
        console.log ("Status hour: "+h);
        results.push({ hour: h, ...simulateHour(state) });
    }
    return results;
}

function loadStateFromForm() {
    let state = JSON.parse(JSON.stringify(stateTemplate));

    state.hydroFarm.level = parseInt(document.getElementById('hydroFarmLevel').value);
    state.roboticFactory.level = parseInt(document.getElementById('roboticFactoryLevel').value);
    state.population = parseInt(document.getElementById('population').value);
    state.populationGP = parseFloat(document.getElementById('populationGP').value);
    state.pp = parseFloat(document.getElementById('pp').value);
    state.raceBonus = parseFloat(document.getElementById('raceBonus').value) / 100;
    state.raceProdBonus = parseFloat(document.getElementById('raceProdBonus').value) / 100;
    state.prioritizeFarm = document.getElementById('prioritizeFarm').checked;
    state.optimal = document.getElementById('optimal').checked;
    state.simulationTime = parseFloat(document.getElementById('hours').value);

    return state;
}

function displayResults(results) {
    const tbody = document.querySelector('#resultsTable tbody');
    tbody.innerHTML = '';

    results.forEach(r => {
        const row = `<tr>
            <td>${r.hour}</td>
            <td>${r.population}</td>
            <td>${r.populationGP.toFixed(2)}</td>
            <td>${r.hydroFarm}</td>
            <td>${r.roboticFactory}</td>
            <td>${r.pp.toFixed(2)}</td>
            <td>${r.gpThisHour.toFixed(2)}</td>
            <td>${r.ppThisHour.toFixed(2)}</td>
        </tr>`;
        tbody.innerHTML += row;
    });
}

// Ejemplo: simular 24 horas
document.getElementById('stateForm').addEventListener('submit', (e) => {
    e.preventDefault();
    console.log("aca");
    // 1. Cargar state desde formulario
    let state = loadStateFromForm();

    // 2. Ejecutar simulación
    let results = runSimulation(state.simulationTime, state);

    // 3. Mostrar resultados
    displayResults(results);
});