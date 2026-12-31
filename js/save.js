const SAVE_KEY = "lengthIncrementalSave";
const LEGACY_KEYS = ["size", "rank", "rankUpCost", "tier", "perSec", "time", "units"];

let statusTimeout = null;

function setSettingsStatus(msg) {
    const el = document.getElementById("settingsStatus");
    if (!el) return;
    el.textContent = msg;
    if (statusTimeout) clearTimeout(statusTimeout);
    statusTimeout = setTimeout(() => {
        el.textContent = "";
    }, 2500);
}

function saveGame(showFeedback = false) {
    const upgData = {};
    for (const upg of upgrades) {
        upgData[upg.name] = upg.bought;
    }
    const data = {
        size: size.toString(),
        perSec: perSec.toString(),
        rankAmt,
        tierAmt,
        pullAmt: pullAmt.toString(),
        pullUnlocked,
        upgrades: upgData,
        time: Date.now()
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    if (showFeedback) setSettingsStatus("Game saved!");
}

function loadGame(silent = false) {
    const raw = localStorage.getItem(SAVE_KEY);
    let data = null;

    if (raw) {
        try {
            data = JSON.parse(raw);
        } catch (e) {
            if (!silent) setSettingsStatus("Failed to load save.");
            return false;
        }
    } else if (localStorage.getItem("size") !== null) {
        data = {
            size: localStorage.getItem("size") || "0",
            perSec: localStorage.getItem("perSec") || "1",
            rankAmt: Number(localStorage.getItem("rank")) || 0,
            tierAmt: Number(localStorage.getItem("tier")) || 0,
            pullAmt: "0",
            pullUnlocked: false,
            upgrades: {}
        };
    } else {
        if (!silent) setSettingsStatus("No save found.");
        return false;
    }

    size = new Decimal(data.size || "0");
    rankAmt = Number(data.rankAmt) || 0;
    rankUpCost = getRankCost(rankAmt);
    tierAmt = Number(data.tierAmt) || 0;
    tierReq = getTierReq(tierAmt);
    pullAmt = new Decimal(data.pullAmt || "0");
    pullUnlocked = Boolean(data.pullUnlocked) || pullAmt.gt(0) || size.gte(pullReq);

    document.getElementById("upgs").innerHTML = "";
    const savedUpgs = data.upgrades || {};
    let hasSavedUpgrades = false;
    for (const upg of upgrades) {
        upg.bought = Number(savedUpgs[upg.name]) || 0;
        if (upg.bought > 0) hasSavedUpgrades = true;
    }

    if (hasSavedUpgrades) {
        perSec = new Decimal("1");
        for (const upg of upgrades) {
            for (let i = 0; i < upg.bought; i++) {
                upg.effect();
            }
            if (upg.bought > 0) makeUpgrade(upg);
        }
    } else {
        perSec = new Decimal(data.perSec || "1");
    }

    checkRanks();
    updateTabs();
    updateDisplay();

    if (rankAmt > 0 || tierAmt > 0 || pullUnlocked || size.gt(0)) {
        startGameLoop();
    } else {
        stopGameLoop();
    }

    if (!silent) setSettingsStatus("Game loaded!");
    return true;
}

function resetGame() {
    if (!confirm("Are you sure you want to reset all progress? This cannot be undone.")) return;
    stopGameLoop();
    localStorage.removeItem(SAVE_KEY);
    for (const key of LEGACY_KEYS) {
        localStorage.removeItem(key);
    }
    size = new Decimal("0");
    perSec = new Decimal("1");
    rankAmt = 0;
    rankUpCost = getRankCost(0);
    tierAmt = 0;
    tierReq = getTierReq(0);
    pullAmt = new Decimal("0");
    pullUnlocked = false;
    for (const upg of upgrades) {
        upg.bought = 0;
    }
    document.getElementById("upgs").innerHTML = "";
    updateTabs();
    updateDisplay();
    setSettingsStatus("Game reset!");
}

document.getElementById("saveBtn").addEventListener("click", () => saveGame(true));
document.getElementById("loadBtn").addEventListener("click", () => loadGame(false));
document.getElementById("resetBtn").addEventListener("click", resetGame);

setInterval(() => {
    if (loopStarted || rankAmt > 0 || tierAmt > 0 || pullUnlocked) {
        saveGame(false);
    }
}, 10000);

window.addEventListener("beforeunload", () => {
    if (loopStarted || rankAmt > 0 || tierAmt > 0 || pullUnlocked) {
        saveGame(false);
    }
});

loadGame(true);
