document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.sync.get(['apiKey', 'model'], ({ apiKey, model }) => {
    if (apiKey) document.getElementById('apiKey').value = apiKey;
    if (model) document.getElementById('model').value = model;
  });

  document.getElementById('save-btn').addEventListener('click', () => {
    const apiKey = document.getElementById('apiKey').value.trim();
    const model = document.getElementById('model').value;
    chrome.storage.sync.set({ apiKey, model }, () => {
      const msg = document.getElementById('success');
      msg.style.display = 'block';
      setTimeout(() => { msg.style.display = 'none'; }, 3000);
    });
  });
});
