let allowedTabs = new Set();
let blockedTabs = new Set(); // Новый список для тотальной блокировки на вкладке

async function enableDebugger(tabId) {
    try {
        await chrome.debugger.attach({ tabId }, "1.3");
        await chrome.debugger.sendCommand({ tabId }, "Fetch.enable", {
            patterns: [
                { urlPattern: "*", resourceType: "XHR", requestStage: "Request" },
                { urlPattern: "*", resourceType: "Ping", requestStage: "Request" }
            ]
        });
    } catch (e) {}
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo.status === 'loading') {
        allowedTabs.delete(tabId);
        blockedTabs.delete(tabId); // Сбрасываем блокировку при обновлении
        enableDebugger(tabId);
    }
});

chrome.debugger.onEvent.addListener(async (source, method, params) => {
    if (method === "Fetch.requestPaused") {
        const { requestId, request } = params;
        const tabId = source.tabId;

        // Если включен режим "Разрешить всё" для этой вкладки
        if (allowedTabs.has(tabId)) {
            chrome.debugger.sendCommand({ tabId }, "Fetch.continueRequest", { requestId });
            return;
        }

        // Если включен режим "Заблокировать всё" для этой вкладки
        if (blockedTabs.has(tabId)) {
            chrome.debugger.sendCommand({ tabId }, "Fetch.failRequest", { requestId, errorReason: "Aborted" });
            return;
        }

        const payload = request.postData ? decodeURIComponent(request.postData) : "Нет данных (GET)";

        chrome.tabs.sendMessage(tabId, {
            type: 'SHOW_FIREWALL',
            url: request.url,
            method: request.method,
            payload: payload,
            reqId: requestId
        }).catch(() => {
            chrome.debugger.sendCommand({ tabId }, "Fetch.continueRequest", { requestId });
        });
    }
});

chrome.runtime.onMessage.addListener((msg, sender) => {
    if (msg.type === 'DECISION') {
        const tabId = sender.tab.id;
        const { action, reqId } = msg;

        if (action === 'allow_all_once') allowedTabs.add(tabId);
        if (action === 'block_all_once') blockedTabs.add(tabId);

        const method = (action === 'block' || action === 'block_all_once') ? "Fetch.failRequest" : "Fetch.continueRequest";
        const p = { requestId: reqId };
        if (method === "Fetch.failRequest") p.errorReason = "Aborted";

        chrome.debugger.sendCommand({ tabId }, method, p, () => {
            if (chrome.runtime.lastError) console.warn("Request expired:", reqId);
        });
    }
});
