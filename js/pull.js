const pullReq = new Decimal("1e6");

let pullAmt = new Decimal("0");
let pullUnlocked = false;

function getPullGain() {
    if (size.lt(pullReq)) return new Decimal("0");
    return size.div(pullReq).pow(0.5).floor();
}

function getPullBuff() {
    return pullAmt.add(1).pow(1.5);
}
function doPull() {
    const gain = getPullGain();
    if (gain.lte(0)) return;
    pullAmt = pullAmt.add(gain);
    pullUnlocked = true;
    size = new Decimal("0");
    rankAmt = 0;
    rankUpCost = getRankCost(0);
    tierAmt = 0;
    tierReq = getTierReq(0);
    perSec = new Decimal("1");
    for (const upg of upgrades) {
        upg.bought = 0;
    }
    document.getElementById("upgs").innerHTML = "";
    updateDisplay();
    updatePullDisplay();
    updateTabs();
    saveGame();
}
function updatePullDisplay() {
    if (size.gte(pullReq))
        pullUnlocked = true;
    const gain = getPullGain();
    document.getElementById("pullGain").textContent = formatNum(gain, 0);
    document.getElementById("pullBuff").textContent = formatNum(getPullBuff(), 2);
    document.getElementById("pullBtn").disabled = gain.lte(0);
    const pullCurr = document.getElementById("pullCurrency");
    if (pullCurr) {
        pullCurr.hidden = !pullUnlocked;
        document.getElementById("pullDisplay").textContent = formatNum(pullAmt, 0) + " Pulls";
    }
}
document.getElementById("pullBtn").onclick = doPull;

