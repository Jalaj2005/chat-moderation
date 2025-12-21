// Mock database of toxic phrases and polite alternatives
const moderationRules = [
    { toxic: "u suck", alternative: "I'm having trouble with this approach.", category: "Harassment" },
    { toxic: "shut up", alternative: "Could you please let me finish?", category: "Aggressive" },
    { toxic: "hate you", alternative: "I strongly disagree with that.", category: "Hostility" },
    { toxic: "losers", alternative: "I think we can do better as a team.", category: "Toxicity" }
];

function sendMessage() {
    const input = document.getElementById('messageInput');
    const chatBox = document.getElementById('chat-box');
    const text = input.value.trim();

    if (text === "") return;

    // 1. Run Moderation Check
    const violation = checkModeration(text);

    if (violation) {
        showModAssistant(violation, text);
        // We don't send the message yet if it's toxic
    } else {
        appendMessage("user", text);
        input.value = "";
        hideModAssistant();
    }
}

function checkModeration(text) {
    return moderationRules.find(rule => 
        text.toLowerCase().includes(rule.toxic.toLowerCase())
    );
}

function showModAssistant(violation, originalText) {
    const panel = document.getElementById('violation-card');
    const emptyState = document.getElementById('analysis-content');
    const typeLabel = document.getElementById('violation-type');
    const suggestionText = document.getElementById('suggested-text');

    emptyState.classList.add('hidden');
    panel.classList.remove('hidden');

    typeLabel.innerText = `Type: ${violation.category}`;
    suggestionText.innerText = violation.alternative;
    
    // Pulse effect on the input to show it's blocked
    document.querySelector('.input-wrapper').style.borderColor = "#ef4444";
}

function hideModAssistant() {
    document.getElementById('violation-card').classList.add('hidden');
    document.getElementById('analysis-content').classList.remove('hidden');
    document.querySelector('.input-wrapper').style.borderColor = "#334155";
}

function applySuggestion() {
    const suggestion = document.getElementById('suggested-text').innerText;
    const input = document.getElementById('messageInput');
    
    input.value = suggestion;
    hideModAssistant();
    sendMessage(); // Send the cleaned version automatically
}

function appendMessage(sender, text) {
    const chatBox = document.getElementById('chat-box');
    const msgDiv = document.createElement('div');
    msgDiv.className = `msg ${sender}`;
    msgDiv.innerHTML = `<strong>${sender === 'user' ? 'You' : 'AI'}:</strong> ${text}`;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}
