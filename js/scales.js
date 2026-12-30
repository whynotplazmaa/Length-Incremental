const scales = [
    { name: "scale", mult: 1.3 },
    { name: "super scale", mult: 1.6 },
    { name: "mega scale", mult: 2.0 },
    { name: "giga scale", mult: 2.6 },
    { name: "hyper scale", mult: 3.8 },
    { name: "ultra scale", mult: 6.0 },
    { name: "mega hyper scale", mult: 10 },
    { name: "ultra mega scale", mult: 15 }
];
const softcaps = [
    { name: "softcap", mult: 0.9 },
    { name: "super softcap", mult: 0.8 },
    { name: "mega softcap", mult: 0.6 },
    { name: "giga softcap", mult: 0.5 },
    { name: "hyper softcap", mult: 0.2 },
    { name: "ultra softcap", mult: 0.1 },
    { name: "mega hyper softcap", mult: 0.05 }
];

function scaleAmount(amount, starts) {
    let x = new Decimal(amount);
    const len = Math.min(starts.length, scales.length);
    for (let i = len - 1; i >= 0; i--) {
        if (starts[i] != null && x.gt(starts[i])) {
            const s = new Decimal(starts[i]);
            x = x.div(s).pow(scales[i].mult).mul(s);
        }
    }
    return x;
}

function applyScales(cost, amount, starts) {
    for (let i = 0; i < starts.length && i < scales.length; i++) {
        if (starts[i] != null && amount >= starts[i]) {
            cost = cost.pow(scales[i].mult);
        }
    }
    return cost;
}

function getScaleName(amount, starts) {
    let active = "";
    for (let i = 0; i < starts.length && i < scales.length; i++) {
        if (starts[i] != null && amount >= starts[i]) {
            active = scales[i].name;
        }
    }
    return active;
}

function applySoftcaps(val, starts) {
    for (let i = 0; i < starts.length && i < softcaps.length; i++) {
        if (starts[i] != null && val.gte(starts[i])) {
            val = val.div(starts[i]).pow(softcaps[i].mult).mul(starts[i]);
        }
    }
    return val;
}