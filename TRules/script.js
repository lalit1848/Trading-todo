document.addEventListener('DOMContentLoaded', function() {
    // Initialize Lucide icons
    lucide.createIcons();
    
    // DOM Elements
    const rulesTab = document.getElementById('rules-tab');
    const todoTab = document.getElementById('todo-tab');
    const rulesPage = document.getElementById('rules-page');
    const todoPage = document.getElementById('todo-page');
    const pnlInput = document.getElementById('pnl-input');
    const ruleYesButton = document.getElementById('rule-yes');
    const ruleNoButton = document.getElementById('rule-no');
    const saveButton = document.getElementById('save-button');
    const lockedMessage = document.getElementById('locked-message');
    const entriesList = document.getElementById('entries-list');
    const entryForm = document.getElementById('entry-form');
    
    // State
    let currentPnl = '';
    let currentRuleFollow = null;
    let todoEntries = [];
    let todayEntry = null;
    const today = new Date().toDateString();

    // password
    const correctPassword = "8080"; // Change this to your desired password
    const overlay = document.getElementById('password-overlay');
    const passwordInput = document.getElementById('password-input');
    const submitBtn = document.getElementById('password-submit');
    const errorMsg = document.getElementById('password-error');
    
    // Initialize the app
    function init() {
        loadEntries();
        setupEventListeners();
        updateUI();
        passwordInput.focus();
    }

    // Password func and Listener
    function checkPassword() {
            if (passwordInput.value === correctPassword) {
                overlay.style.display = 'none';
            } else {
                errorMsg.style.display = 'block';
                passwordInput.value = '';
            }
    }

    submitBtn.addEventListener('click', checkPassword);
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') checkPassword();
    });
    
    // Load saved entries from localStorage
    function loadEntries() {
        const saved = localStorage.getItem('trading-todos');
        if (saved) {
            todoEntries = JSON.parse(saved);
            todoEntries.sort((a, b) => new Date(b.date) - new Date(a.date));
            
            // Check if there's already an entry for today
            const existingToday = todoEntries.find(entry => entry.date === today);
            if (existingToday) {
                todayEntry = existingToday;
                currentPnl = existingToday.pnl.toString();
                currentRuleFollow = existingToday.ruleFollow;
            }
        }
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Tab navigation
        rulesTab.addEventListener('click', () => switchTab('rules'));
        todoTab.addEventListener('click', () => switchTab('todo'));
        
        // PNL input
        pnlInput.addEventListener('input', (e) => {
            currentPnl = e.target.value;
            updatePnlInputStyle();
            updateSaveButtonState();
        });
        
        // Rule follow buttons
        ruleYesButton.addEventListener('click', () => setRuleFollow(true));
        ruleNoButton.addEventListener('click', () => setRuleFollow(false));
        
        // Save button
        saveButton.addEventListener('click', saveEntry);
    }
    
    // Switch between tabs
    function switchTab(tab) {
        if (tab === 'rules') {
            rulesTab.classList.add('active');
            todoTab.classList.remove('active');
            rulesPage.classList.add('active');
            todoPage.classList.remove('active');
        } else {
            rulesTab.classList.remove('active');
            todoTab.classList.add('active');
            rulesPage.classList.remove('active');
            todoPage.classList.add('active');
        }
    }
    
    // Set rule follow value
    function setRuleFollow(value) {
        currentRuleFollow = value;
        if (value) {
            ruleYesButton.classList.add('active', 'yes');
            ruleNoButton.classList.remove('active', 'no');
        } else {
            ruleYesButton.classList.remove('active', 'yes');
            ruleNoButton.classList.add('active', 'no');
        }
        updateSaveButtonState();
    }
    
    // Update PNL input style based on value
    function updatePnlInputStyle() {
        const numValue = parseFloat(currentPnl);
        pnlInput.classList.remove('positive', 'negative');
        
        if (currentPnl && !isNaN(numValue)) {
            if (numValue > 0) {
                pnlInput.classList.add('positive');
            } else if (numValue < 0) {
                pnlInput.classList.add('negative');
            }
        }
    }
    
    // Update save button state
    function updateSaveButtonState() {
        const canSave = currentPnl !== '' && currentRuleFollow !== null && !todayEntry;
        saveButton.disabled = !canSave;
    }
    
    // Save entry
    function saveEntry() {
        if (currentPnl === '' || currentRuleFollow === null || todayEntry) return;
        
        const newEntry = {
            id: Date.now().toString(),
            date: today,
            pnl: parseFloat(currentPnl),
            ruleFollow: currentRuleFollow,
            isEditable: false
        };
        
        todoEntries.unshift(newEntry);
        todayEntry = newEntry;
        
        localStorage.setItem('trading-todos', JSON.stringify(todoEntries));
        updateUI();
    }
    
    // Update UI based on current state
    function updateUI() {
        // Update form state
        if (todayEntry) {
            pnlInput.value = currentPnl;
            pnlInput.disabled = true;
            setRuleFollow(currentRuleFollow);
            ruleYesButton.disabled = true;
            ruleNoButton.disabled = true;
            entryForm.classList.add('disabled');
            lockedMessage.classList.add('visible');
        } else {
            pnlInput.disabled = false;
            ruleYesButton.disabled = false;
            ruleNoButton.disabled = false;
            entryForm.classList.remove('disabled');
            lockedMessage.classList.remove('visible');
        }
        
        updatePnlInputStyle();
        updateSaveButtonState();
        renderEntries();
    }
    
    // Render saved entries
    function renderEntries() {
        if (todoEntries.length === 0) {
            entriesList.innerHTML = '<p class="no-entries">No entries yet</p>';
            return;
        }
        
        entriesList.innerHTML = '';
        todoEntries.forEach(entry => {
            const entryElement = document.createElement('div');
            entryElement.className = 'entry-card';
            entryElement.innerHTML = `
                <div class="entry-content">
                    <p class="entry-date">${entry.date}</p>
                    <div class="entry-details">
                        <div class="detail-item">
                            <span class="detail-label">PNL:</span>
                            <span class="badge ${entry.pnl > 0 ? 'positive' : 'negative'}">$${entry.pnl}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Rule follow:</span>
                            <span class="badge ${entry.ruleFollow ? 'positive' : 'negative'}">${entry.ruleFollow ? 'Yes' : 'No'}</span>
                        </div>
                    </div>
                </div>
            `;
            entriesList.appendChild(entryElement);
        });
    }
    
    // Initialize the application
    init();
});