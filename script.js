document.addEventListener('DOMContentLoaded', () => {
    const emailInput = document.getElementById('email-input');
    const toneSelect = document.getElementById('tone-select');
    const actionBtns = document.querySelectorAll('.action-btn');
    const rewrittenResult = document.getElementById('rewritten-result');
    const placeholderText = document.getElementById('placeholder-text');
    const loader = document.getElementById('loader');
    const copyBtn = document.getElementById('copy-btn');
    const clearBtn = document.getElementById('clear-btn');

    // Handle Action Buttons
    actionBtns.forEach(btn => {
        btn.addEventListener('click', async () => {
            const emailText = emailInput.value.trim();
            const tone = toneSelect.value;
            const action = btn.getAttribute('data-action');

            if (!emailText) {
                alert('Please enter some email text first!');
                return;
            }

            // UI State: Loading
            showLoading();

            try {
                const response = await fetch('/api/rewrite', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ emailText, tone, action })
                });

                const data = await response.json();

                if (data.rewrittenText) {
                    displayResult(data.rewrittenText);
                } else if (data.error) {
                    alert('Error: ' + data.error);
                    showPlaceholder();
                }
            } catch (error) {
                console.error('Fetch error:', error);
                alert('Connection error. Is the server running?');
                showPlaceholder();
            }
        });
    });

    // Helper Functions
    function showLoading() {
        placeholderText.classList.add('hidden');
        rewrittenResult.classList.add('hidden');
        loader.classList.remove('hidden');
    }

    function displayResult(text) {
        loader.classList.add('hidden');
        rewrittenResult.innerText = text;
        rewrittenResult.classList.remove('hidden');

        // Auto-animate text entry if possible or just show
        rewrittenResult.style.animation = 'fadeIn 0.5s ease-out';
    }

    function showPlaceholder() {
        loader.classList.add('hidden');
        rewrittenResult.classList.add('hidden');
        placeholderText.classList.remove('hidden');
    }

    // Copy to Clipboard
    copyBtn.addEventListener('click', () => {
        const text = rewrittenResult.innerText;
        if (!text || rewrittenResult.classList.contains('hidden')) return;

        navigator.clipboard.writeText(text).then(() => {
            const originalText = copyBtn.innerText;
            copyBtn.innerText = 'Copied!';
            copyBtn.style.color = '#34d399';
            setTimeout(() => {
                copyBtn.innerText = originalText;
                copyBtn.style.color = '';
            }, 2000);
        });
    });

    // Clear Input
    clearBtn.addEventListener('click', () => {
        emailInput.value = '';
        showPlaceholder();
    });
});
