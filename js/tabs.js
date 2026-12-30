const tabs = [
    { id: "main",     name: "Main",     unlocked: () => true },
    { id: "pull",     name: "Pull",     unlocked: () => pullUnlocked },
    { id: "settings", name: "Settings", unlocked: () => true }
];

let currentTab = "main";

function switchTab(tabId) {
    currentTab = tabId;
    document.querySelectorAll(".tabContent").forEach(el => {
        el.classList.toggle("active", el.id === "tab-" + tabId);
    });
    document.querySelectorAll(".tabBtn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.tab === tabId);
    });
}

function makeTabs() {
    const container = document.getElementById("tabs");
    for (const tab of tabs) {
        const btn = document.createElement("button");
        btn.className = "tabBtn";
        btn.dataset.tab = tab.id;
        btn.textContent = tab.name;
        btn.addEventListener("click", () => switchTab(tab.id));
        container.appendChild(btn);
    }
    switchTab(currentTab);
    updateTabs();
}

function updateTabs() {
    for (const tab of tabs) {
        const btn = document.querySelector(`.tabBtn[data-tab="${tab.id}"]`);
        if (btn) btn.hidden = !tab.unlocked();
    }
}

makeTabs();