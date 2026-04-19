function showFirewall(msg) {
    if (document.getElementById('mydata-root')) {
        chrome.runtime.sendMessage({type: 'DECISION', action: 'allow', reqId: msg.reqId});
        return;
    }

    const root = document.createElement('div');
    root.id = 'mydata-root';
    document.documentElement.appendChild(root);
    const shadow = root.attachShadow({mode: 'open'});

    shadow.innerHTML = `
        <style>
            .ov { position: fixed; top:0; left:0; width:100vw; height:100vh; background: rgba(0,0,0,0.92); z-index: 2147483647; color: white; display: flex; align-items: center; justify-content: center; font-family: sans-serif; }
            .modal { background: #1a1a1a; padding: 25px; border: 1px solid #333; border-radius: 12px; max-width: 550px; width: 90%; text-align: center; box-shadow: 0 20px 50px rgba(0,0,0,0.7); }
            .url { color: #58a6ff; font-size: 11px; margin: 10px 0; word-break: break-all; background: #0d1117; padding: 8px; border-radius: 4px; text-align: left; border: 1px solid #30363d; }
            .payload { color: #ffa657; font-size: 11px; max-height: 120px; overflow-y: auto; background: #222; padding: 8px; margin-bottom: 15px; text-align: left; white-space: pre-wrap; font-family: monospace; }
            .method { display: inline-block; padding: 2px 6px; background: #f0f6fc; color: #1a1a1a; border-radius: 3px; font-size: 10px; font-weight: bold; margin-bottom: 5px; }
            .btns-row { display: flex; gap: 10px; margin-bottom: 10px; }
            button { padding: 12px; cursor: pointer; border: none; border-radius: 6px; font-weight: bold; flex: 1; transition: 0.2s; }
            .ok { background: #238636; color: white; }
            .no { background: #da3633; color: white; }
            .all-btn { background: #30363d; color: #adbac7; border: 1px solid #444c56; font-size: 12px; }
            button:hover { filter: brightness(1.2); }
        </style>
        <div class="ov">
            <div class="modal">
                <h3 style="margin:0">Контроль отправки данных</h3>
                <div style="text-align: left; margin-top: 15px;">
                    <span class="method">${msg.method}</span>
                    <div class="url">${msg.url}</div>
                    <div class="payload">${msg.payload}</div>
                </div>
                <div class="btns-row">
                    <button class="ok" id="ok">РАЗРЕШИТЬ</button>
                    <button class="no" id="no">БЛОКИРОВАТЬ</button>
                </div>
                <div class="btns-row">
                    <button class="all-btn" id="allowAll">РАЗРЕШИТЬ ВСЁ НА СТРАНИЦЕ</button>
                    <button class="all-btn" id="blockAll" style="border-color: #da3633; color: #f85149;">БЛОКИРОВАТЬ ВСЁ</button>
                </div>
            </div>
        </div>
    `;

    shadow.getElementById('ok').onclick = () => { root.remove(); chrome.runtime.sendMessage({type: 'DECISION', action: 'allow', reqId: msg.reqId}); };
    shadow.getElementById('no').onclick = () => { root.remove(); chrome.runtime.sendMessage({type: 'DECISION', action: 'block', reqId: msg.reqId}); };
    shadow.getElementById('allowAll').onclick = () => { root.remove(); chrome.runtime.sendMessage({type: 'DECISION', action: 'allow_all_once', reqId: msg.reqId}); };
    shadow.getElementById('blockAll').onclick = () => { root.remove(); chrome.runtime.sendMessage({type: 'DECISION', action: 'block_all_once', reqId: msg.reqId}); };
}

chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === 'SHOW_FIREWALL') showFirewall(msg);
});
