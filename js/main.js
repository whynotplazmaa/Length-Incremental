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
    { baseCost: 0, baseMult: 1 },
    { baseCost: 400, baseMult: 2 },
    { baseCost: 5000, baseMult: 3 },
    { baseCost: 45000, baseMult: 5 },
    { baseCost: 300000, baseMult: 10 },
    { baseCost: 2500000, baseMult: 18 },
    { baseCost: 25000000, baseMult: 35 },
    { baseCost: 300000000, baseMult: 70 }
];
const tiers = [
    { baseMult: 1.5, reqRank: 4 },
    { baseMult: 5, reqRank: 6 },
    { baseMult: 15, reqRank: 10 },
    { baseMult: 80, reqRank: 12 }
];
const rankScaleStarts = [8, 14, 22, 35, 55, 85, 130, 190];
const tierScaleStarts = [4, 8, 14, 22, 35, 55, 85, 130];
const perSecSoftcaps = [new Decimal("1e6"), new Decimal("1e12")];

function getRankCost(r) {
    if (r < ranks.length) return new Decimal(ranks[r].baseCost);
    const lastIdx = ranks.length - 1;
    const effR = scaleAmount(r, rankScaleStarts);
    return new Decimal(ranks[lastIdx].baseCost).mul(Decimal.pow(10, effR.sub(lastIdx).pow(1.45).mul(1.35)));
}

function getRankMult(r) {
    if (r < ranks.length) return new Decimal(ranks[r].baseMult);
    const extra = r - (ranks.length - 1);
    return new Decimal(ranks[ranks.length - 1].baseMult).mul(Decimal.pow(1.35, extra));
}

function getTierReq(t) {
    if (t < tiers.length) return new Decimal(tiers[t].reqRank);
    const lastIdx = tiers.length - 1;
    const effT = scaleAmount(t + 1, tierScaleStarts);
    const effLast = scaleAmount(tiers.length, tierScaleStarts);
    return new Decimal(tiers[lastIdx].reqRank).add(effT.sub(effLast).mul(3)).ceil();
}

function getTierMult(t) {
    if (t <= 0) return new Decimal(1);
    if (t <= tiers.length) return new Decimal(tiers[t - 1].baseMult);
    const extra = t - tiers.length;
    return new Decimal(tiers[tiers.length - 1].baseMult).mul(Decimal.pow(3, extra));
}

let lastTime = performance.now();
let loopStarted = false;
let size = new Decimal("0");
let perSec = new Decimal("1");
let rankAmt = 0;
let rankUpCost = new Decimal("0");
let tierAmt = 0;
let tierReq = getTierReq(0);
function saveGame() {
    localStorage.setItem("size", size.toString());
    localStorage.setItem("rank", rankAmt);
    localStorage.setItem("rankUpCost", rankUpCost.toString());
    localStorage.setItem("tier", tierAmt);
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
function getEffectivePerSec() {
    return applySoftcaps(perSec.mul(getRankMult(rankAmt)).mul(getTierMult(tierAmt)).mul(getPullBuff()), perSecSoftcaps);
}
function updateDisplay() {
    document.getElementById("sizeDisplay").textContent = formatSize(size);
    document.getElementById("perSecDisplay").textContent = formatSize(getEffectivePerSec());
    const scaleName = getScaleName(rankAmt, rankScaleStarts);
    document.getElementById("rankScale").textContent = scaleName ? `${scaleName} ` : "";
    document.getElementById("rankDisplay").textContent = formatRank(rankAmt);
    document.getElementById("rankUpCost").textContent = formatSize(rankUpCost);
    document.getElementById("rankBtn").disabled = size.lt(rankUpCost);
    const tierScaleName = getScaleName(tierAmt, tierScaleStarts);
    document.getElementById("tierScale").textContent = tierScaleName ? `${tierScaleName} ` : "";
    document.getElementById("tierDisplay").textContent = formatRank(tierAmt);
    document.getElementById("tierReqDisplay").textContent = formatRank(tierReq);
    document.getElementById("tierMultDisplay").textContent = formatNum(getTierMult(tierAmt), 2);
    document.getElementById("tierNextMultDisplay").textContent = formatNum(getTierMult(tierAmt + 1), 2);
    document.getElementById("tierBtn").disabled = new Decimal(rankAmt).lt(tierReq);
    updatePullDisplay();
}
function gameLoop(currentTime) {
    let dt = (currentTime - lastTime) / 1000;
    lastTime = currentTime;
    const effectivePerSec = getEffectivePerSec();
    size = size.add(effectivePerSec.mul(dt));
    document.getElementById("sizeDisplay").textContent = formatSize(size);
    checkRanks();
    requestAnimationFrame(gameLoop);
}
function doTierUp() {
    if (new Decimal(rankAmt).lt(tierReq)) return;
    tierAmt++;
    tierReq = getTierReq(tierAmt);
    size = new Decimal("0");
    rankAmt = 0;
    rankUpCost = getRankCost(0);
    perSec = new Decimal("1");
    for (const upg of upgrades) {
        upg.bought = 0;
    }
    document.getElementById("upgs").innerHTML = "";
    updateDisplay();
    saveGame();
    checkRanks();
}
document.getElementById("rankBtn").addEventListener("click", () => {
    if (size.gte(rankUpCost)) {
        size = size.sub(rankUpCost);
        rankAmt++;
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
document.getElementById("tierBtn").addEventListener("click", doTierUp);
