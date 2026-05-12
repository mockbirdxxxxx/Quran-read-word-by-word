const textSource = document.getElementById('textSource');
const wordContainer = document.getElementById('wordContainer');
const playButton = document.getElementById('playButton');
const stopButton = document.getElementById('stopButton');
const loadSample = document.getElementById('loadSample');
const voiceSelect = document.getElementById('voiceSelect');
const speedRange = document.getElementById('speedRange');
const speedValue = document.getElementById('speedValue');
const status = document.getElementById('status');

let words = [];
let currentIndex = 0;
let isPlaying = false;
let currentUtterance = null;
let voices = [];

function setStatus(text) {
  status.textContent = text;
}

function loadVoices() {
  voices = speechSynthesis.getVoices();
  voiceSelect.innerHTML = '';

  const arabicVoices = voices.filter(voice => voice.lang.startsWith('ar'));
  const usedVoices = arabicVoices.length ? arabicVoices : voices;

  usedVoices.forEach(voice => {
    const option = document.createElement('option');
    option.value = voice.name;
    option.textContent = `${voice.name} (${voice.lang})`;
    voiceSelect.appendChild(option);
  });

  if (voiceSelect.options.length === 0) {
    const fallbackOption = document.createElement('option');
    fallbackOption.value = '';
    fallbackOption.textContent = 'لا يوجد صوت عربي متاح';
    voiceSelect.appendChild(fallbackOption);
  }
}

function findVoiceByName(name) {
  return voices.find(v => v.name === name) || null;
}

function normalizeText(text) {
  return text.trim().replace(/\n+/g, ' ').replace(/\s+/g, ' ');
}

function splitArabicWords(text) {
  const tokens = text.split(/(\s+)/);
  return tokens.filter(token => token.trim().length > 0);
}

function renderWords(text) {
  wordContainer.innerHTML = '';
  words = splitArabicWords(normalizeText(text));

  words.forEach((word, index) => {
    const span = document.createElement('span');
    span.textContent = word;
    span.dataset.index = index;
    span.addEventListener('click', () => {
      stopReading();
      currentIndex = index;
      speakCurrentWord();
    });
    wordContainer.appendChild(span);
  });
}

function highlightWord(index) {
  const spans = wordContainer.querySelectorAll('span');
  spans.forEach(span => span.classList.toggle('active', Number(span.dataset.index) === index));
  if (index >= 0 && spans[index]) {
    spans[index].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function speakCurrentWord() {
  if (!words.length || currentIndex >= words.length) {
    stopReading();
    setStatus('انتهى النص.');
    return;
  }

  const word = words[currentIndex];
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = 'ar-SA';
  utterance.rate = Number(speedRange.value);

  const selectedVoice = findVoiceByName(voiceSelect.value);
  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  utterance.onstart = () => {
    isPlaying = true;
    currentUtterance = utterance;
    highlightWord(currentIndex);
    setStatus(`تشغيل الكلمة ${currentIndex + 1} من ${words.length}`);
  };

  utterance.onend = () => {
    currentIndex += 1;
    if (isPlaying) {
      speakCurrentWord();
    }
  };

  utterance.onerror = () => {
    setStatus('حدث خطأ أثناء التشغيل. حاول تغيير الصوت أو تحديث الصفحة.');
    stopReading();
  };

  speechSynthesis.speak(utterance);
}

function stopReading() {
  isPlaying = false;
  if (speechSynthesis.speaking) {
    speechSynthesis.cancel();
  }
  currentUtterance = null;
  highlightWord(-1);
}

playButton.addEventListener('click', () => {
  if (isPlaying) {
    setStatus('التشغيل مستمر بالفعل. يمكنك الضغط على إيقاف ثم إعادة التشغيل.');
    return;
  }
  renderWords(textSource.value);
  currentIndex = 0;
  speakCurrentWord();
});

stopButton.addEventListener('click', () => {
  stopReading();
  setStatus('تم الإيقاف.');
});

loadSample.addEventListener('click', () => {
  textSource.value = `بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nالْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ\nالرَّحْمَٰنِ الرَّحِيمِ\nمَالِكِ يَوْمِ الدِّينِ\nإِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ\nاهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ\nصِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ`;
  renderWords(textSource.value);
  setStatus('تم تحميل عينة سورة الفاتحة. اضغط تشغيل للاستماع كلمة بكلمة.');
});

speedRange.addEventListener('input', () => {
  speedValue.textContent = speedRange.value;
});

window.speechSynthesis.onvoiceschanged = loadVoices;
loadVoices();
renderWords(textSource.value);
setStatus('جاهز للتشغيل. اختر صوتًا واضغط تشغيل.');
