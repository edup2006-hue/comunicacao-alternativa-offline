/*
 * Fixar e Desafixar Tela no Android com PIN.
 * Cria o botão minúsculo posicionado junto aos botões de controle no topo da tela,
 * e exibe o modal numérico de PIN para travar/destravar a fixação de tela.
 */
(function () {
    function init() {
        if (document.getElementById("screen-pin-btn")) {
            return;
        }

        function isAndroid() {
            return window.AndroidScreenPinning && typeof window.AndroidScreenPinning.isPinned === 'function';
        }

        function getStoredPin() {
            try {
                var settingsRaw = localStorage.getItem("AG_APP_SETTINGS");
                if (settingsRaw) {
                    var settings = JSON.parse(settingsRaw);
                    if (settings && settings.unlockPasscode) {
                        return String(settings.unlockPasscode);
                    }
                }
            } catch (e) {
                console.warn("Erro ao ler AG_APP_SETTINGS", e);
            }
            return "";
        }

        function savePin(pin) {
            try {
                var settingsRaw = localStorage.getItem("AG_APP_SETTINGS") || "{}";
                var settings = JSON.parse(settingsRaw);
                settings.unlockPasscode = String(pin);
                localStorage.setItem("AG_APP_SETTINGS", JSON.stringify(settings));
            } catch (e) {
                console.warn("Erro ao salvar AG_APP_SETTINGS", e);
            }
        }

        function isCurrentlyPinned() {
            if (isAndroid()) {
                return window.AndroidScreenPinning.isPinned();
            }
            return window._mockPinned !== false;
        }

        function updateButtonUI(btn, pinned) {
            if (pinned) {
                btn.className = "screen-pin-btn pinned";
                btn.innerHTML = '<i class="fas fa-thumbtack"></i>';
                btn.setAttribute("title", "Tela Fixada (Clique para Desafixar)");
                btn.setAttribute("aria-label", "Tela Fixada");
            } else {
                btn.className = "screen-pin-btn unpinned";
                btn.innerHTML = '<i class="fas fa-thumbtack" style="transform: rotate(45deg); opacity: 0.7;"></i>';
                btn.setAttribute("title", "Tela Desafixada (Clique para Fixar)");
                btn.setAttribute("aria-label", "Tela Desafixada");
            }
        }

        function positionButton(btn) {
            if (btn.parentNode !== document.body) {
                document.body.appendChild(btn);
            }
            btn.style.position = "fixed";
            btn.style.zIndex = "9999";

            var floatingControls = document.querySelector(".floating-controls");
            if (floatingControls && floatingControls.offsetWidth > 0) {
                var rect = floatingControls.getBoundingClientRect();
                btn.style.top = rect.top + "px";
                btn.style.left = (rect.right + 6) + "px";
                btn.style.right = "auto";
                btn.style.transform = "none";
                btn.style.display = "inline-flex";
            } else {
                var header = document.querySelector(".srow.header");
                if (header && header.offsetWidth > 0) {
                    btn.style.top = "6px";
                    btn.style.right = "10px";
                    btn.style.left = "auto";
                    btn.style.transform = "none";
                    btn.style.display = "inline-flex";
                } else {
                    btn.style.top = "0.25em";
                    btn.style.left = "calc(50% + 60px)";
                    btn.style.right = "auto";
                    btn.style.transform = "translateX(-50%)";
                    btn.style.display = "inline-flex";
                }
            }
        }

        var style = document.createElement("style");
        style.type = "text/css";
        style.innerHTML = `
            .screen-pin-btn {
                width: 32px;
                height: 32px;
                min-width: 32px;
                min-height: 32px;
                border-radius: 50%;
                background-color: rgba(30, 30, 30, 0.55);
                color: #ffffff;
                border: 1px solid rgba(255, 255, 255, 0.6);
                box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
                display: inline-flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                outline: none;
                font-size: 0.85em;
                padding: 0;
                margin: 0;
                transition: background-color 0.2s ease-in-out, transform 0.2s ease-in-out;
            }
            .screen-pin-btn:hover, .screen-pin-btn:focus {
                background-color: rgba(0, 0, 0, 0.85);
                transform: scale(1.08);
            }
            .screen-pin-btn.unpinned {
                background-color: rgba(180, 40, 40, 0.65);
                border-color: rgba(255, 200, 200, 0.7);
            }

            .pin-modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100vw;
                height: 100vh;
                background-color: rgba(0, 0, 0, 0.6);
                backdrop-filter: blur(3px);
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
                font-family: Raleway, "Helvetica Neue", Helvetica, Arial, sans-serif;
            }
            .pin-modal-card {
                background: #ffffff;
                border-radius: 16px;
                padding: 24px;
                width: 320px;
                max-width: 90vw;
                box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
                text-align: center;
                animation: pinModalAppear 0.2s ease-out;
            }
            @keyframes pinModalAppear {
                from { transform: scale(0.85); opacity: 0; }
                to { transform: scale(1); opacity: 1; }
            }
            .pin-modal-title {
                font-size: 1.2em;
                font-weight: bold;
                color: #333333;
                margin-bottom: 6px;
            }
            .pin-modal-subtitle {
                font-size: 0.88em;
                color: #666666;
                margin-bottom: 16px;
            }
            .pin-display-dots {
                font-size: 1.5em;
                letter-spacing: 8px;
                color: #266697;
                min-height: 38px;
                line-height: 38px;
                margin-bottom: 12px;
                border-bottom: 2px solid #DBF4FF;
            }
            .pin-error-msg {
                color: #d9534f;
                font-size: 0.85em;
                min-height: 20px;
                margin-bottom: 10px;
                font-weight: bold;
            }
            .pin-keypad {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 10px;
                margin-bottom: 16px;
            }
            .pin-keypad-btn {
                background: #f4f6f8;
                border: 1px solid #dcdcdc;
                border-radius: 10px;
                padding: 10px 0;
                font-size: 1.2em;
                font-weight: bold;
                color: #333333;
                cursor: pointer;
                transition: background 0.15s;
                touch-action: manipulation;
            }
            .pin-keypad-btn:active {
                background: #d0e4ff;
            }
            .pin-actions {
                display: flex;
                gap: 8px;
                justify-content: space-between;
            }
            .pin-action-btn {
                flex: 1;
                padding: 10px 0;
                border-radius: 8px;
                font-size: 0.95em;
                font-weight: bold;
                cursor: pointer;
                border: none;
            }
            .pin-cancel-btn {
                background: #e4e6eb;
                color: #444444;
            }
            .pin-confirm-btn {
                background: #266697;
                color: #ffffff;
            }
        `;
        document.head.appendChild(style);

        var btn = document.createElement("button");
        btn.id = "screen-pin-btn";
        updateButtonUI(btn, isCurrentlyPinned());
        positionButton(btn);

        setInterval(function () {
            updateButtonUI(btn, isCurrentlyPinned());
            positionButton(btn);
        }, 500);

        btn.addEventListener("click", function () {
            showPinModal(btn);
        });
    }

    function showPinModal(btn) {
        var existing = document.getElementById("pin-modal-overlay");
        if (existing) existing.remove();

        function isAndroid() {
            return window.AndroidScreenPinning && typeof window.AndroidScreenPinning.isPinned === 'function';
        }

        function getStoredPin() {
            try {
                var settingsRaw = localStorage.getItem("AG_APP_SETTINGS");
                if (settingsRaw) {
                    var settings = JSON.parse(settingsRaw);
                    if (settings && settings.unlockPasscode) {
                        return String(settings.unlockPasscode);
                    }
                }
            } catch (e) {
                console.warn("Erro ao ler AG_APP_SETTINGS", e);
            }
            return "";
        }

        function savePin(pin) {
            try {
                var settingsRaw = localStorage.getItem("AG_APP_SETTINGS") || "{}";
                var settings = JSON.parse(settingsRaw);
                settings.unlockPasscode = String(pin);
                localStorage.setItem("AG_APP_SETTINGS", JSON.stringify(settings));
            } catch (e) {
                console.warn("Erro ao salvar AG_APP_SETTINGS", e);
            }
        }

        function isCurrentlyPinned() {
            if (isAndroid()) {
                return window.AndroidScreenPinning.isPinned();
            }
            return window._mockPinned !== false;
        }

        function togglePinState() {
            if (isAndroid()) {
                if (window.AndroidScreenPinning.isPinned()) {
                    window.AndroidScreenPinning.unpinScreen();
                    return false;
                } else {
                    window.AndroidScreenPinning.pinScreen();
                    return true;
                }
            } else {
                window._mockPinned = !window._mockPinned;
                return window._mockPinned;
            }
        }

        function updateButtonUI(btn, pinned) {
            if (pinned) {
                btn.className = "screen-pin-btn pinned";
                btn.innerHTML = '<i class="fas fa-thumbtack"></i>';
                btn.setAttribute("title", "Tela Fixada (Clique para Desafixar)");
                btn.setAttribute("aria-label", "Tela Fixada");
            } else {
                btn.className = "screen-pin-btn unpinned";
                btn.innerHTML = '<i class="fas fa-thumbtack" style="transform: rotate(45deg); opacity: 0.7;"></i>';
                btn.setAttribute("title", "Tela Desafixada (Clique para Fixar)");
                btn.setAttribute("aria-label", "Tela Desafixada");
            }
        }

        var storedPin = getStoredPin();
        var isSettingNewPin = !storedPin || storedPin.length < 4;

        var overlay = document.createElement("div");
        overlay.id = "pin-modal-overlay";
        overlay.className = "pin-modal-overlay";

        var card = document.createElement("div");
        card.className = "pin-modal-card";

        var pinned = isCurrentlyPinned();

        var titleText = pinned ? "Desafixar Tela" : "Fixar Tela";
        var subText = isSettingNewPin
            ? "Crie um PIN (4 a 6 dígitos) para gerenciar a fixação:"
            : "Digite o PIN para alterar a fixação de tela:";

        card.innerHTML = `
            <div class="pin-modal-title"><i class="fas fa-thumbtack" style="margin-right: 6px;"></i> ${titleText}</div>
            <div class="pin-modal-subtitle">${subText}</div>
            <div class="pin-display-dots" id="pin-display">_ _ _ _</div>
            <div class="pin-error-msg" id="pin-error-msg"></div>
            <div class="pin-keypad">
                <button class="pin-keypad-btn" data-val="1">1</button>
                <button class="pin-keypad-btn" data-val="2">2</button>
                <button class="pin-keypad-btn" data-val="3">3</button>
                <button class="pin-keypad-btn" data-val="4">4</button>
                <button class="pin-keypad-btn" data-val="5">5</button>
                <button class="pin-keypad-btn" data-val="6">6</button>
                <button class="pin-keypad-btn" data-val="7">7</button>
                <button class="pin-keypad-btn" data-val="8">8</button>
                <button class="pin-keypad-btn" data-val="9">9</button>
                <button class="pin-keypad-btn" data-val="clear"><i class="fas fa-trash-alt" style="font-size:0.8em"></i></button>
                <button class="pin-keypad-btn" data-val="0">0</button>
                <button class="pin-keypad-btn" data-val="back"><i class="fas fa-backspace" style="font-size:0.8em"></i></button>
            </div>
            <div class="pin-actions">
                <button class="pin-action-btn pin-cancel-btn" id="pin-cancel-btn">Cancelar</button>
                <button class="pin-action-btn pin-confirm-btn" id="pin-confirm-btn">OK</button>
            </div>
        `;

        overlay.appendChild(card);
        document.body.appendChild(overlay);

        var currentInput = "";
        var displayEl = document.getElementById("pin-display");
        var errorEl = document.getElementById("pin-error-msg");

        function updateDisplay() {
            if (currentInput.length === 0) {
                displayEl.textContent = "_ _ _ _";
            } else {
                var dots = "";
                for (var i = 0; i < currentInput.length; i++) {
                    dots += "● ";
                }
                displayEl.textContent = dots.trim();
            }
        }

        var keyBtns = card.querySelectorAll(".pin-keypad-btn");
        keyBtns.forEach(function (kBtn) {
            kBtn.addEventListener("click", function (e) {
                e.preventDefault();
                var val = kBtn.getAttribute("data-val");
                errorEl.textContent = "";

                if (val === "clear") {
                    currentInput = "";
                } else if (val === "back") {
                    if (currentInput.length > 0) {
                        currentInput = currentInput.substring(0, currentInput.length - 1);
                    }
                } else if (val && currentInput.length < 6) {
                    currentInput += val;
                }
                updateDisplay();
            });
        });

        function cleanup() {
            window.removeEventListener("keydown", onKeyDown);
        }

        document.getElementById("pin-cancel-btn").addEventListener("click", function () {
            cleanup();
            overlay.remove();
        });

        function onKeyDown(evt) {
            if (evt.key >= "0" && evt.key <= "9") {
                if (currentInput.length < 6) {
                    currentInput += evt.key;
                    updateDisplay();
                }
            } else if (evt.key === "Backspace") {
                if (currentInput.length > 0) {
                    currentInput = currentInput.substring(0, currentInput.length - 1);
                    updateDisplay();
                }
            } else if (evt.key === "Enter") {
                submitPin();
            } else if (evt.key === "Escape") {
                cleanup();
                overlay.remove();
            }
        }
        window.addEventListener("keydown", onKeyDown);

        function submitPin() {
            if (currentInput.length < 4) {
                errorEl.textContent = "O PIN deve ter pelo menos 4 dígitos.";
                return;
            }

            if (isSettingNewPin) {
                savePin(currentInput);
                storedPin = currentInput;
            }

            if (currentInput === storedPin) {
                cleanup();
                overlay.remove();
                var newPinned = togglePinState();
                updateButtonUI(btn, newPinned);
            } else {
                errorEl.textContent = "PIN incorreto!";
                currentInput = "";
                updateDisplay();
            }
        }

        document.getElementById("pin-confirm-btn").addEventListener("click", function () {
            submitPin();
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
