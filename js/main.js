const UNITS = [
    { name: "meters",      value: new Decimal("1") },
    { name: "kilometers",  value: new Decimal("1e3") },
    { name: "Megameters",  value: new Decimal("1e6") },
    { name: "Gigameters",  value: new Decimal("1e9") },
    { name: "Terameters",  value: new Decimal("1e12") },
    { name: "light-years", value: new Decimal("9.4607304725808e15") },
    { name: "parsecs",     value: new Decimal("3.085677581e16") },
    { name: "kiloparsecs", value: new Decimal("3.085677581e19") },
    { name: "megaparsecs", value: new Decimal("3.085677581e22") },
    { name: "gigaparsecs", value: new Decimal("3.085677581e25") },
    { name: "Universes",   value: new Decimal("8.8e26") }
];
const ranks = [
    { baseCost: 0, baseMult: 1},
    { baseCost: 250, baseMult: 2},
    { baseCost: 3000, baseMult: 3},
    { baseCost: 20000, baseMult: 5},
    { baseCost: 100000, baseMult: 12},
    { baseCost: 500000, baseMult: 20},
    { baseCost: 2000000, baseMult: 50},
    { baseCost: 10000000, baseMult: 100}
];
const tiers = [
    { baseMult: 1.5, reqRank: 4 },
    { baseMult: 5, reqRank: 6 },
    { baseMult: 15, reqRank: 10 },
    { baseMult: 80, reqRank: 12 }
]
const rankScaleStarts = [8, 15, 25, 40, 65, 100, 150, 220];
const perSecSoftcaps = [new Decimal("1e6"), new Decimal("1e12")];

function getRankCost(r) {
    if (r < ranks.length) return new Decimal(ranks[r].baseCost);
    const lastIdx = ranks.length - 1;
    const effR = scaleAmount(r, rankScaleStarts);
    return new Decimal(ranks[lastIdx].baseCost).mul(Decimal.pow(10, effR.sub(lastIdx)));
}

function getRankMult(r) {
    if (r < ranks.length) return new Decimal(ranks[r].baseMult);
    const extra = r - (ranks.length - 1);
    return new Decimal(ranks[ranks.length - 1].baseMult).mul(Decimal.pow(1.5, extra));
}

let lastTime = performance.now();
let loopStarted = false;
let size = new Decimal("0");
let perSec = new Decimal("1");
let rankAmt = 0;
let rankUpCost = new Decimal("0");
function saveGame() {
    localStorage.setItem("size", size.toString());
    localStorage.setItem("rank", rankAmt);
    localStorage.setItem("rankUpCost", rankUpCost.toString());
    localStorage.setItem("perSec", perSec.toString());
    localStorage.setItem("time", Date.now());
    localStorage.setItem("units", JSON.stringify(UNITS));
}

function formatNum(num, decimals = 2) {
    if (num.lt(1000)) {
        return num.toFixed(decimals);
    }
    if (num.lt(1e100000)) {
        return num.mantissa.toFixed(2) + "e" + num.exponent;
    }
    return num.toStringWDec(2);
}
function formatRank(r) {
    return formatNum(new Decimal(r), 0);
}
function formatSize(meters) {
    if (meters.eq(0)) return "0.00 meters";
    for (let i = UNITS.length - 1; i >= 0; i--) {
        if (meters.gte(UNITS[i].value)) {
            const scaled = meters.div(UNITS[i].value);
            return `${formatNum(scaled, 2)} ${UNITS[i].name}`;
        }
    }

    return `${formatNum(meters, 2)} meters`;
}
function updateDisplay() {
    document.getElementById("sizeDisplay").textContent = formatSize(size);
    document.getElementById("perSecDisplay").textContent = formatSize(applySoftcaps(perSec.mul(getPullBuff()), perSecSoftcaps));
    const scaleName = getScaleName(rankAmt, rankScaleStarts);
    document.getElementById("rankScale").textContent = scaleName ? `${scaleName} ` : "";
    document.getElementById("rankDisplay").textContent = formatRank(rankAmt);
    document.getElementById("rankUpCost").textContent = formatSize(rankUpCost);
    document.getElementById("rankBtn").disabled = size.lt(rankUpCost);
    updatePullDisplay();
}
function gameLoop(currentTime) {
    let dt = (currentTime - lastTime) / 1000;
    lastTime = currentTime;
    const effectivePerSec = applySoftcaps(perSec.mul(getPullBuff()), perSecSoftcaps);
    size = size.add(effectivePerSec.mul(dt));
    document.getElementById("sizeDisplay").textContent = formatSize(size);
    checkRanks();
    requestAnimationFrame(gameLoop);
}
document.getElementById("rankBtn").addEventListener("click", () => {
    if (size.gte(rankUpCost)) {
        size = size.sub(rankUpCost);
        rankAmt++;
        perSec = perSec.mul(getRankMult(rankAmt));
        rankUpCost = getRankCost(rankAmt);
        updateDisplay();
        saveGame();
        checkRanks();
        if (!loopStarted) {
            loopStarted = true;
            lastTime = performance.now();
            requestAnimationFrame(gameLoop);
        }
    }
});
