const chatBox = document.getElementById("chat-box");
const warningBox = document.getElementById("warning-box");

async function sendMessage() {
  console.log("Send clicked");

  const input = document.getElementById("messageInput");
  const message = input.value.trim(); // ✅ defined here

  console.log("Message:", message);

  if (!message) return;

  warningBox.innerHTML = "";
  input.value = "";

  try {
    const response = await fetch("http://localhost:5000/moderate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message })
    });

    console.log("Response received");

    const data = await response.json();
    console.log("Data:", data);

    // ✅ SAFE MESSAGE
    if (data.status === "safe") {
      addMessage(message);
    }

    // ❌ UNSAFE MESSAGE
    else {
      warningBox.innerHTML = `
        <div class="warning">
          ⚠️ Message blocked: ${data.reason}<br/>
          <span class="suggestion">Suggested: "${data.suggestion}"</span><br/>
          <button type="button" onclick="sendSuggested('${data.suggestion.replace(/'/g, "\\'")}')">
            Send Suggested Message
          </button>
        </div>
      `;
    }

  } catch (err) {
    console.error("Fetch error:", err);
  }
}

function addMessage(text) {
  const div = document.createElement("div");
  div.className = "message user";
  div.innerText = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function sendSuggested(text) {
  addMessage(text);
  warningBox.innerHTML = "";
}
