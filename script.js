/**
 * BugBuddy - Frontend & Backend Integration
 */

const exampleSnippets = {
    nameError: `name = "Rahul"\n\nprint(nam)`,
    indexError: `numbers = [10, 20, 30]\n\nprint(numbers[5])`,
    zeroDivision: `total_score = 100\nplayers = 0\n\nscore_per_player = total_score / players`,
    syntaxError: `for i in range(5)\n    print(i)`,
    typeError: `age = "20"\nprint(age + 5)`
};

const codeInput = document.getElementById('code-input');
const lineNumbers = document.getElementById('line-numbers');
const exampleSelector = document.getElementById('example-selector');
const analyzeBtn = document.getElementById('analyze-btn');
const analysisContent = document.getElementById('analysis-content');
const statusBadge = document.getElementById('status-badge');
const clearBtn = document.getElementById('clear-btn');
const copyBtn = document.getElementById('copy-btn');

function updateLineNumbers() {
    const lines = codeInput.value.split('\n').length;
    let numbersHtml = '';
    for (let i = 1; i <= lines; i++) {
        numbersHtml += `${i}<br>`;
    }
    lineNumbers.innerHTML = numbersHtml;
}

codeInput.addEventListener('scroll', () => { lineNumbers.scrollTop = codeInput.scrollTop; });
codeInput.addEventListener('input', updateLineNumbers);

exampleSelector.addEventListener('change', (e) => {
    const selected = e.target.value;
    if (exampleSnippets[selected]) {
        codeInput.value = exampleSnippets[selected];
        updateLineNumbers();
        resetAnalysisPanel();
    }
});

clearBtn.addEventListener('click', () => {
    codeInput.value = '';
    updateLineNumbers();
    resetAnalysisPanel();
});

copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(codeInput.value);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => copyBtn.textContent = 'Copy', 2000);
});

function resetAnalysisPanel() {
    statusBadge.className = 'status-badge status-idle';
    statusBadge.textContent = 'Ready';
    analysisContent.innerHTML = `
        <div class="empty-state">
            <svg width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
            <p>Enter your code and click "Analyze My Code" to see beginner-friendly explanations of your bugs.</p>
        </div>
    `;
}

function renderAnalysis(data) {
    if (!data.error_type) {
        statusBadge.className = 'status-badge status-idle';
        statusBadge.style.background = 'rgba(16, 185, 129, 0.15)';
        statusBadge.style.color = 'var(--success-green)';
        statusBadge.style.border = '1px solid rgba(16, 185, 129, 0.3)';
        statusBadge.textContent = '✅ NO ERRORS';

        analysisContent.innerHTML = `
            <div class="analysis-block">
                <h4 class="text-green">All Clear!</h4>
            </div>
            <div class="analysis-block">
                <h4>What happened?</h4>
                <p>${data.what}</p>
            </div>
            <div class="analysis-block">
                <h4>Why?</h4>
                <p>${data.why}</p>
            </div>
        `;
        return;
    }

    statusBadge.className = 'status-badge status-error';
    statusBadge.style = '';
    statusBadge.textContent = '🔴 ERROR FOUND';

    analysisContent.innerHTML = `
        <div class="analysis-block">
            <h4 class="text-red">${data.error_type} &bull; Line ${data.line}</h4>
        </div>
        
        <div class="analysis-block">
            <h4>What happened?</h4>
            <p>${data.what}</p>
        </div>

        <div class="analysis-block">
            <h4>Why did this happen?</h4>
            <p>${data.why}</p>
        </div>

        ${data.fix_remove || data.fix_add ? `
        <div class="analysis-block">
            <h4>How to fix it</h4>
            <div class="code-diff">
                ${data.fix_remove ? `<span class="diff-remove">${data.fix_remove}</span>` : ''}
                ${data.fix_add ? `<span class="diff-add">${data.fix_add}</span>` : ''}
            </div>
        </div>
        ` : ''}

        <div class="analysis-block">
            <h4>Concept to Learn</h4>
            <div class="concept-box">
                <span>${data.concept}</span>
                <button class="btn-small btn-ghost">Learn More &rarr;</button>
            </div>
        </div>
    `;
}

analyzeBtn.addEventListener('click', async () => {
    const currentCode = codeInput.value.trim();
    if (!currentCode) return;

    statusBadge.className = 'status-badge status-idle';
    statusBadge.textContent = 'Analyzing...';
    analysisContent.innerHTML = `
        <div class="loader-container">
            <div class="spinner"></div>
            <p>BugBuddy is securely reading your code...</p>
        </div>
    `;

    try {
        const response = await fetch('http://127.0.0.1:5000/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: currentCode })
        });

        const data = await response.json();
        renderAnalysis(data);

    } catch (error) {
        renderAnalysis({
            error_type: "ConnectionError",
            line: "?",
            what: "BugBuddy could not connect to the backend server.",
            why: "Make sure your Flask server is running in your terminal on port 5000.",
            fix_remove: "",
            fix_add: "Check terminal for 'python app.py'",
            concept: "Networking & APIs"
        });
    }
});

window.onload = () => {
    codeInput.value = exampleSnippets.nameError;
    updateLineNumbers();
    
    const option = document.createElement('option');
    option.value = "typeError";
    option.textContent = "Example: TypeError";
    exampleSelector.appendChild(option);
};
