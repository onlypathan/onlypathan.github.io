/* Raya's voice.
   Works now:  "Listen to response" under each reply, using the voice built into the visitor's browser.
   Not yet:    the microphone and "Start voice conversation" only show a "coming soon" note.
               Connect them in the last section below. */
(() => {
  const synth = window.speechSynthesis;
  const face = window.RayaFace;
  const icon = paths => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const SPEAKER = icon('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.500 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>');
  const STOP = icon('<rect x="6" y="6" width="12" height="12" rx="2"/>');

  const note = document.getElementById('voicenote'), messages = document.getElementById('messages');
  let noteTimer;
  function showNote(text) {
    note.textContent = text;
    note.hidden = false;
    messages.scrollTop = messages.scrollHeight; // keep the newest reply in view
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { note.hidden = true; }, 5000);
  }

  let current = null; // the "Listen" button that is speaking now

  const label = (button, speaking) => {
    button.innerHTML = (speaking ? STOP : SPEAKER) + `<span>${speaking ? 'Stop listening' : 'Listen to response'}</span>`;
  };
  function stop() {
    if (!current) return;
    label(current, false);
    current = null;
    synth.cancel();
    face?.stopTalking();
  }
  function pickVoice() {
    const english = synth.getVoices().filter(v => /^en/i.test(v.lang));
    for (const name of [/Aria|Jenny/, /Ava/, /Samantha/, /Google US English/, /Zoe|Allison|Susan|Karen|Moira/])
      for (const v of english) if (name.test(v.name)) return v;
    return english.find(v => /US/i.test(v.lang)) || english[0];
  }
  function listen(button, text) {
    const again = current === button;
    stop();
    if (again) return; // second click = stop
    current = button;
    label(button, true);
    const voice = pickVoice();
    const spoken = text.replace(/^•\s*(.*)$/gm, '$1.').replace(/(\d)\s*–\s*(\d)/g, '$1 to $2').replace(/\s*·\s*/g, ', ');
    // One sentence at a time: some browsers cut off a single long speech.
    const parts = spoken.split(/(?<=[.!?;])\s+/).filter(Boolean);
    parts.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      if (voice) u.voice = voice;
      u.lang = voice?.lang || 'en-US';
      if (i === 0) u.onstart = () => { if (current === button) face?.startTalking(); };
      if (i === parts.length - 1) u.onend = () => { if (current === button) stop(); };
      u.onerror = e => { if (current !== button) return; console.warn('Speech failed:', e.error); stop(); showNote('Sorry, your browser could not play the voice.'); };
      synth.speak(u);
    });
  }

  if (synth && window.SpeechSynthesisUtterance) {
    synth.getVoices(); // some browsers load the list in the background
    new MutationObserver(list => {
      for (const { addedNodes } of list) for (const n of addedNodes) {
        if (n.nodeType !== 1 || !n.matches('.msg')) continue;
        if (n.matches('.user')) { stop(); continue; } // a new question ends the old speech
        if (n.matches('.pending')) continue;
        const text = n.textContent, button = document.createElement('button');
        button.type = 'button';
        button.className = 'listen';
        label(button, false);
        button.onclick = () => listen(button, text);
        n.append(button);
        const box = n.closest('.messages');
        if (box) box.scrollTop = box.scrollHeight;
      }
    }).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(() => { if (document.getElementById('chat').hidden) stop(); })
      .observe(document.getElementById('chat'), { attributes: true, attributeFilter: ['hidden'] });
    addEventListener('pagehide', stop);
  }

  // Microphone and voice conversation: replace comingSoon with the real feature later.
  const comingSoon = () => showNote('Voice is coming soon. Please type your question for now.');
  document.getElementById('mic').onclick = comingSoon;
  document.getElementById('voicechat').onclick = comingSoon;
})();
