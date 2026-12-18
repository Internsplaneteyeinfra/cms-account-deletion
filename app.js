(function () {
  const API_BASE = "https://solar-backend-production-e9a8053f.up.railway.app";

  const panels = {
    1: {
      title: "Step 1 · Authentication",
      text: "The app signs the user in and receives a JWT access token that authorises the deletion request.",
      code: `POST ${API_BASE}/api/token/
Content-Type: application/json

{ "username": "<username>", "password": "<password>" }

→ 200 OK
{ "access": "<jwt_access>", "refresh": "<jwt_refresh>" }`,
    },
    2: {
      title: "Step 2 · Settings → Danger Zone",
      text: "The user opens Settings and taps DELETE ACCOUNT in the Danger Zone. No request is sent yet.",
      code: `// Flutter
onPressed: () => showDeleteAccountDialog(context)`,
    },
    3: {
      title: "Step 3 · Explicit confirmation",
      text: "The confirm button stays disabled until the user types DELETE. This prevents accidental deletion.",
      code: `final canDelete = text.trim().toUpperCase() == 'DELETE';

ElevatedButton(
  onPressed: (!canDelete || isDeleting) ? null : confirm,
  child: Text('DELETE ACCOUNT'),
)`,
    },
    4: {
      title: "Step 4 · Deactivation request",
      text: "The app sends the authenticated request. On 200 OK it clears stored tokens and returns to the login screen.",
      code: `POST ${API_BASE}/api/accounts/me/deactivate/
Authorization: Bearer <jwt_access>
Content-Type: application/json

{ "confirmation": "DELETE" }

→ 200 OK   (user.is_active = false)`,
    },
  };

  const screens = document.querySelectorAll(".screen");
  const bars = document.querySelectorAll("#progress span");
  const panelTitle = document.getElementById("panel-title");
  const panelText = document.getElementById("panel-text");
  const panelCode = document.getElementById("panel-code");

  const loginForm = document.getElementById("login-form");
  const username = document.getElementById("username");
  const password = document.getElementById("password");
  const signedInAs = document.getElementById("signed-in-as");
  const confirmInput = document.getElementById("confirm-input");
  const confirmBtn = document.getElementById("confirm-delete");
  const confirmError = document.getElementById("confirm-error");
  const doneLog = document.getElementById("done-log");

  function go(step) {
    screens.forEach((s) => s.classList.toggle("active", Number(s.dataset.step) === step));
    bars.forEach((b, i) => b.classList.toggle("done", i < step));
    const p = panels[step];
    panelTitle.textContent = p.title;
    panelText.textContent = p.text;
    panelCode.textContent = p.code;
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    signedInAs.textContent = username.value.trim() || "demo user";
    password.value = "";
    go(2);
  });

  document.getElementById("open-confirm").addEventListener("click", () => {
    confirmInput.value = "";
    confirmBtn.disabled = true;
    confirmError.style.display = "none";
    go(3);
    confirmInput.focus();
  });

  document.getElementById("cancel-confirm").addEventListener("click", () => go(2));

  confirmInput.addEventListener("input", () => {
    confirmBtn.disabled = confirmInput.value.trim().toUpperCase() !== "DELETE";
  });

  confirmBtn.addEventListener("click", () => {
    confirmBtn.disabled = true;
    confirmBtn.textContent = "Deleting…";
    setTimeout(() => {
      confirmBtn.textContent = "DELETE ACCOUNT";
      doneLog.innerHTML = "";
      [
        "Deactivation request accepted (200 OK)",
        "Account marked inactive on the server",
        "Access and refresh tokens cleared from the device",
        "Signed out and returned to the login screen",
      ].forEach((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        doneLog.appendChild(li);
      });
      go(4);
    }, 1200);
  });

  document.getElementById("restart").addEventListener("click", () => {
    username.value = "";
    password.value = "";
    go(1);
  });

  go(1);
})();
