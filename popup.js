const radioButtons = document.querySelectorAll('input[name="mode"]');
const statusText = document.getElementById('stat');

chrome.storage.local.get(['filterMode'], (result) => {
    if (result.filterMode) {
        document.querySelector(`input[value="${result.filterMode}"]`).checked = true;
    }
    statusText.innerText = `Режим: ${result.filterMode || 'all'}`;
});

radioButtons.forEach(radio => {
    radio.addEventListener('change', (e) => {
        const mode = e.target.value;
        chrome.storage.local.set({ filterMode: mode }, () => {
            statusText.innerText = `Режим: ${mode}`;
            console.log('Настройка сохранена');
        });
    });
});
