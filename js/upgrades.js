const upgrades = [
    {
        name: "upg1",
        baseCost: new FormattedDecimal(20),
        costGrowth: 1.5,
        bought: 0,
        scaleStarts: [5, 15, 30],
        desc: "Stretch",
        effect: () => { perSec = perSec.add(2); }
    },
    {
        name: "upg2",
        baseCost: new FormattedDecimal(50),
        costGrowth: 2,
        bought: 0,
        scaleStarts: [3, 10, 20],
        desc: "Stretch Harder",
        effect: () => { perSec = perSec.add(5); }
    }
];

function getUpgCost(upg) {
    const effBought = scaleAmount(upg.bought, upg.scaleStarts);
    return new FormattedDecimal(upg.baseCost.mul(Decimal.pow(upg.costGrowth, effBought)));
}

function updateUpgradeBtn(upg) {
    const btn = document.getElementById(upg.name);
    if (!btn) return;
    const scaleLabel = getScaleName(upg.bought, upg.scaleStarts);
    const prefix = scaleLabel ? `[${scaleLabel}] ` : "";
    btn.innerHTML = `
    <span>${prefix}${upg.desc} (${upg.bought})</span>
    <span class="btnDesc">Costs ${getUpgCost(upg)}</span>
    `;
}

function makeUpgrade(upg) {
    if (document.getElementById(upg.name)) return;
    const btn = document.createElement("button");
    btn.className = "mainUpgs";
    btn.id = upg.name;
    document.getElementById("upgs").appendChild(btn);
    updateUpgradeBtn(upg);
}

function checkRanks() {
    if (rankAmt >= 1) makeUpgrade(upgrades[0]);
    if (rankAmt >= 1 && size.gte(30)) makeUpgrade(upgrades[1]);
    for (const upg of upgrades) {
        const btn = document.getElementById(upg.name);
        if (btn) btn.disabled = size.lt(getUpgCost(upg));
    }
    updateTabs();
    updateDisplay();
}

function buyUpg(upg) {
    const cost = getUpgCost(upg);
    if (size.gte(cost)) {
        size = size.sub(cost);
        upg.bought++;
        upg.effect();
        updateUpgradeBtn(upg);
    }
}
document.getElementById("upgs").addEventListener("click", e => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const upg = upgrades.find(u => u.name === btn.id);
    if (upg) buyUpg(upg);
    checkRanks();
    updateDisplay();
});