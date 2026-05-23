// API endpoint (assuming backend runs on localhost:8000 for now)
const API_URL = 'http://localhost:8000/api/chat';

// State
let characterData = {
    name: '',
    personality: '',
    neverSay: ''
};
let chatHistory = [];
let messagesRemaining = 5;

// DOM Elements
const setupScreen = document.getElementById('setup-screen');
const chatScreen = document.getElementById('chat-screen');
const setupForm = document.getElementById('setup-form');

const chatTitle = document.getElementById('chat-title');
const msgCounter = document.getElementById('msg-counter');
const chatHistoryContainer = document.getElementById('chat-history');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const btnSend = document.getElementById('btn-send');
const chatInputContainer = document.getElementById('chat-input-container');
const chatEndedContainer = document.getElementById('chat-ended-container');
const btnRestart = document.getElementById('btn-restart');

// Handle Setup Submission
setupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    characterData.name = document.getElementById('char-name').value.trim();
    characterData.personality = document.getElementById('char-personality').value.trim();
    characterData.neverSay = document.getElementById('char-neversay').value.trim();
    
    if (!characterData.name || !characterData.personality || !characterData.neverSay) return;
    
    // Transition to chat screen
    setupScreen.classList.remove('active');
    chatScreen.classList.add('active');
    chatTitle.textContent = characterData.name;
    
    // Trigger initial greeting from character by sending an empty "system-like" prompt 
    // or just let the user send the first message as per UI spec?
    // "User opens the app for the first time... Gus's first message appears..." 
    // Wait, the spec says "Gus's first message appears: 'What do you want?'"
    // Let's make an initial API call to get a greeting.
    await sendInitialGreeting();
});

async function sendInitialGreeting() {
    appendMessage('model', '...', true);
    
    // Send a hidden prompt to get the conversation started
    const requestPayload = {
        characterName: characterData.name,
        personality: characterData.personality,
        neverSay: characterData.neverSay,
        history: [{ role: 'user', content: 'Say hello to me in your character.' }]
    };
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestPayload)
        });
        
        const data = await response.json();
        removeLoadingMessage();
        
        if (response.ok) {
            appendMessage('model', data.reply);
            // We append to local history so it has context, but we don't count the initial greeting against the 5 messages.
            chatHistory.push({ role: 'model', content: data.reply });
        } else {
            appendMessage('model', 'Error connecting to character.');
        }
    } catch (err) {
        removeLoadingMessage();
        appendMessage('model', 'Failed to wake them up. Is the server running?');
    }
}

// Handle Chat Submission
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (messagesRemaining <= 0) return;
    
    const text = chatInput.value.trim();
    if (!text) return;
    
    // Add user message
    appendMessage('user', text);
    chatHistory.push({ role: 'user', content: text });
    chatInput.value = '';
    
    // Update counter
    messagesRemaining--;
    updateCounter();
    
    if (messagesRemaining === 0) {
        chatInput.disabled = true;
        btnSend.disabled = true;
    }
    
    // Disable input while waiting
    chatInput.disabled = true;
    btnSend.disabled = true;
    appendMessage('model', '...', true);
    
    const requestPayload = {
        characterName: characterData.name,
        personality: characterData.personality,
        neverSay: characterData.neverSay,
        history: chatHistory
    };
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestPayload)
        });
        
        const data = await response.json();
        removeLoadingMessage();
        
        if (response.ok) {
            appendMessage('model', data.reply);
            chatHistory.push({ role: 'model', content: data.reply });
        } else {
            appendMessage('model', 'Error: ' + (data.detail || 'Unknown error'));
        }
    } catch (err) {
        removeLoadingMessage();
        appendMessage('model', 'Network error. Could not connect.');
    }
    
    // Re-enable if we have messages left
    if (messagesRemaining > 0) {
        chatInput.disabled = false;
        btnSend.disabled = false;
        chatInput.focus();
    } else {
        // End of chat UI state
        chatInputContainer.classList.add('hidden');
        chatEndedContainer.classList.remove('hidden');
    }
});

function appendMessage(role, content, isLoading = false) {
    const div = document.createElement('div');
    div.classList.add('message', role);
    if (isLoading) div.classList.add('loading');
    div.textContent = content;
    chatHistoryContainer.appendChild(div);
    chatHistoryContainer.scrollTop = chatHistoryContainer.scrollHeight;
}

function removeLoadingMessage() {
    const loadingMsg = document.querySelector('.message.loading');
    if (loadingMsg) loadingMsg.remove();
}

function updateCounter() {
    msgCounter.textContent = messagesRemaining;
    
    // Trigger pulse animation
    msgCounter.classList.remove('pulse');
    void msgCounter.offsetWidth; // trigger reflow
    msgCounter.classList.add('pulse');
    
    if (messagesRemaining <= 1) {
        msgCounter.style.color = 'var(--error-color)';
    }
}

// Restart
btnRestart.addEventListener('click', () => {
    // Reset state
    characterData = { name: '', personality: '', neverSay: '' };
    chatHistory = [];
    messagesRemaining = 5;
    
    // Reset UI
    chatHistoryContainer.innerHTML = '';
    setupForm.reset();
    msgCounter.textContent = '5';
    msgCounter.style.color = 'var(--accent-color)';
    
    chatEndedContainer.classList.add('hidden');
    chatInputContainer.classList.remove('hidden');
    chatInput.disabled = false;
    btnSend.disabled = false;
    
    chatScreen.classList.remove('active');
    setupScreen.classList.add('active');
});
