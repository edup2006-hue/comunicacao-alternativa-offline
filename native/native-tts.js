/*
 * Voz offline no app Android: o WebView do Android não tem window.speechSynthesis.
 * Este arquivo cria um speechSynthesis compatível usando o motor de voz (TTS) nativo do Android
 * através do plugin @capacitor-community/text-to-speech. Só atua dentro do app empacotado.
 */
(function () {
    var C = window.Capacitor;
    if (!C || typeof C.isNativePlatform !== 'function' || !C.isNativePlatform()) {
        return;
    }
    if (window.speechSynthesis && typeof window.speechSynthesis.getVoices === 'function' && typeof SpeechSynthesisUtterance !== 'undefined') {
        return; // WebView já suporta
    }

    function call(method, options) {
        var plugin = C.Plugins && C.Plugins.TextToSpeech;
        if (plugin && typeof plugin[method] === 'function') {
            return plugin[method](options || {});
        }
        if (typeof C.nativePromise === 'function') {
            return C.nativePromise('TextToSpeech', method, options || {});
        }
        return Promise.reject(new Error('TextToSpeech plugin not available'));
    }

    function Utterance(text) {
        this.text = text === undefined ? '' : String(text);
        this.lang = '';
        this.voice = null;
        this.rate = 1;
        this.pitch = 1;
        this.volume = 1;
        this._listeners = {};
    }
    Utterance.prototype.addEventListener = function (type, fn) {
        (this._listeners[type] = this._listeners[type] || []).push(fn);
    };
    Utterance.prototype.removeEventListener = function (type, fn) {
        var l = this._listeners[type] || [];
        var i = l.indexOf(fn);
        if (i > -1) l.splice(i, 1);
    };
    Utterance.prototype._emit = function (type) {
        var evt = { type: type, target: this, utterance: this, charIndex: 0, elapsedTime: 0 };
        var h = this['on' + type];
        try { if (typeof h === 'function') h.call(this, evt); } catch (e) { console.warn(e); }
        (this._listeners[type] || []).slice().forEach(function (fn) {
            try { fn.call(this, evt); } catch (e) { console.warn(e); }
        }, this);
    };

    var voices = [];
    var current = null;
    var token = 0;

    var synth = {
        speaking: false,
        pending: false,
        paused: false,
        onvoiceschanged: null,
        getVoices: function () { return voices; },
        speak: function (utt) {
            var myToken = ++token;
            if (current && current !== utt) {
                var prev = current;
                current = null;
                prev._emit('end');
            }
            current = utt;
            synth.speaking = true;
            var options = {
                text: utt.text,
                lang: (utt.voice && utt.voice.lang) || utt.lang || 'pt-BR',
                rate: utt.rate || 1,
                pitch: utt.pitch || 1,
                volume: utt.volume === undefined ? 1 : utt.volume,
                category: 'ambient',
                queueStrategy: 0
            };
            if (utt.voice && utt.voice.voiceURI) {
                var idx = -1;
                for (var i = 0; i < voices.length; i++) {
                    if (voices[i].voiceURI === utt.voice.voiceURI) { idx = i; break; }
                }
                if (idx > -1) options.voice = idx;
            }
            utt._emit('start');
            var done = function (isError) {
                if (myToken !== token) return; // replaced by a newer utterance
                synth.speaking = false;
                current = null;
                if (isError) utt._emit('error');
                utt._emit('end');
            };
            call('speak', options).then(function () { done(false); }, function (e) {
                console.warn('TTS speak failed', e);
                done(true);
            });
        },
        cancel: function () {
            token++;
            var u = current;
            current = null;
            synth.speaking = false;
            call('stop').catch(function () {});
            if (u) u._emit('end');
        },
        pause: function () {},
        resume: function () {},
        addEventListener: function () {},
        removeEventListener: function () {}
    };

    function loadVoices() {
        call('getSupportedVoices').then(function (res) {
            var list = (res && res.voices) || [];
            voices = list.map(function (v) {
                return { voiceURI: v.voiceURI, name: v.name, lang: v.lang, localService: v.localService !== false, default: !!v.default };
            });
            // the app may register its listener after this point, so notify a few times (duplicates are ignored by the app)
            [0, 1500, 4000].forEach(function (delay) {
                setTimeout(function () {
                    if (typeof synth.onvoiceschanged === 'function') synth.onvoiceschanged();
                }, delay);
            });
        }).catch(function (e) { console.warn('TTS voices unavailable', e); });
    }

    try {
        Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true, writable: true });
    } catch (e) {
        window.speechSynthesis = synth;
    }
    window.SpeechSynthesisUtterance = Utterance;
    loadVoices();
})();
