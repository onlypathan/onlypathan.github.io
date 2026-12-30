/* Raya's face. Six looks:
     general questions     -> design 8,  "Neon halo":   idle / thinking / talking
     AI, ML, deep learning -> design 14, "Neural mind": idle / thinking / talking
   Thinking shows while a reply is awaited (a .msg.pending bubble is in the chat).
   To change which questions count as AI, edit AI_TOPICS below.

   For a real voice later:
     RayaFace.voice = true;        // stop the automatic timing
     RayaFace.startTalking();      // when the audio starts
     RayaFace.stopTalking();       // when the audio ends                        */
(() => {
  const AI_TOPICS = /\b(a\.?i|m\.?l|gen ?ai|artificial intelligence|(machine|deep|reinforcement|supervised|unsupervised|transfer|multimodal|graph)[ -]?learning|multimodal|neural|llms?|(large )?language models?|rag|retrieval[ -]augmented|nlp|natural language|computer vision|gpt|chatgpt|bert|transformers?|(q)?lora|fine[ -]?tun(e|ed|ing)|embeddings?|vector (search|database|db)s?|generative|predictive|predictions?|anomaly|forecasting|lstm|cnns?|rnns?|gnns?|gcn|graphsage|resnet|pytorch|tensorflow|hugging ?face|langchain|langgraph|random forest|classification|clustering)\b/i;

  const css = `
.raya-face{display:block;width:100%;height:100%;overflow:visible}
.rf-pair{display:block;position:relative;width:100%;height:100%}
.rf-pair .raya-face{position:absolute;inset:0;transition:opacity .45s,transform .45s}
.rf-pair .rf-neural,.raya-ai .rf-pair .rf-halo-face{opacity:0;transform:scale(.8)}
.raya-ai .rf-pair .rf-neural{opacity:1;transform:none}
.raya-face .rf-node{animation:rf-glow 2.4s ease-in-out infinite}
.raya-talking .raya-face .rf-node{animation-duration:.8s}
.raya-face .rf-body{transform-origin:50px 50px;animation:rf-float 4s ease-in-out infinite}
.raya-face .rf-halo{animation:rf-glow 3s ease-in-out infinite}
.raya-face .rf-ring{transform-origin:50px 50px;animation:rf-turn 6s linear infinite}
.raya-face .rf-ring2{transform-origin:50px 50px;animation:rf-turn 10s linear infinite reverse}
.raya-face .rf-look{transition:transform .18s ease-out}
.raya-face .rf-eyes{transform-box:fill-box;transform-origin:center;animation:rf-blink 4.6s infinite}
.raya-face .rf-talk{display:none;transform-box:fill-box;transform-origin:center;animation:rf-talk .3s ease-in-out infinite alternate}
.raya-talking .raya-face .rf-talk{display:inline}
.raya-talking .raya-face .rf-smile{display:none}
.raya-talking .raya-face .rf-ring{animation-duration:2.4s}
.raya-talking .raya-face .rf-halo{animation-duration:.7s}
.raya-face .rf-think,.raya-face .rf-dots{display:none}
.raya-thinking .raya-face .rf-think,.raya-thinking .raya-face .rf-dots{display:inline}
.raya-thinking .raya-face .rf-smile{display:none}
.raya-thinking .raya-face .rf-body{animation:rf-tilt 2.4s ease-in-out infinite}
.raya-thinking .raya-face .rf-ring{animation-duration:1.6s}
.raya-thinking .raya-face .rf-node{animation-duration:1s}
.raya-face .rf-dots circle{animation:rf-dot 1.2s infinite}
.raya-face .rf-dots circle:nth-child(2){animation-delay:.2s}
.raya-face .rf-dots circle:nth-child(3){animation-delay:.4s}
.msg.pending{display:flex;gap:6px;width:max-content;padding:15px 16px}
.msg.pending i{width:7px;height:7px;border-radius:50%;background:#c9b6ff;animation:rf-dot 1.2s infinite}
.msg.pending i:nth-child(2){animation-delay:.2s}
.msg.pending i:nth-child(3){animation-delay:.4s}
@keyframes rf-tilt{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
@keyframes rf-dot{0%,60%,100%{opacity:.25}30%{opacity:1}}
.bot.has-face{width:64px;height:64px;padding:0;border:0;background:none;flex-shrink:0;filter:drop-shadow(0 4px 14px #a78aff66);transition:transform .2s}
.bot.has-face:hover{transform:scale(1.07)}
.chatfloat .invite{align-self:center}
[data-chat].has-face{display:inline-flex;align-items:center;gap:9px;padding-left:9px}
[data-chat] .raya-slot{width:26px;height:26px;margin:-3px 0;flex-shrink:0}
#chat .raya-title{display:flex;align-items:center;gap:11px;padding-right:48px}
#chat .raya-title .raya-slot{width:46px;height:46px;flex-shrink:0}
#chat .raya-title .small{margin:2px 0 0}
@keyframes rf-float{50%{transform:translateY(-2px)}}
@keyframes rf-glow{50%{opacity:.4}}
@keyframes rf-turn{to{transform:rotate(360deg)}}
@keyframes rf-blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}}
@keyframes rf-talk{from{transform:scaleY(.3)}to{transform:scaleY(1.15)}}
@media(prefers-reduced-motion:reduce){.raya-face *,.msg.pending i{animation:none!important;transition:none!important}}`;
  document.head.append(Object.assign(document.createElement('style'), { textContent: css }));

  let count = 0;
  const features = `<g class="rf-look"><g class="rf-eyes"><rect x="32" y="35" width="9" height="22" rx="4.5" fill="#fff"/><rect x="59" y="35" width="9" height="22" rx="4.5" fill="#fff"/></g>
<path class="rf-smile" d="M44 66q6 5 12 0" fill="none" stroke="#cfc2ff" stroke-width="2.8" stroke-linecap="round"/><ellipse class="rf-talk" cx="50" cy="68" rx="6" ry="5.5" fill="#cfc2ff"/><path class="rf-think" d="M45 68h10" stroke="#cfc2ff" stroke-width="2.8" stroke-linecap="round"/></g>`;
  const dots = '<g class="rf-dots" fill="#a78aff"><circle cx="84" cy="9" r="3.5"/><circle cx="94" cy="4" r="3.5"/><circle cx="104" cy="-1" r="3.5"/></g>';
  const nodes = [[50,6],[24,15],[76,15],[8,38],[92,38],[10,64],[90,64],[27,86],[73,86],[50,95]];
  const links = [[0,1],[0,2],[1,3],[2,4],[3,5],[4,6],[5,7],[6,8],[7,9],[8,9],[1,2],[7,8],[0,3],[0,4],[5,9],[6,9]];
  const neural = () => `<svg class="raya-face rf-neural" viewBox="0 0 100 100" aria-hidden="true"><g class="rf-body"><circle cx="50" cy="51" r="33" fill="#1b1538"/>
${links.map(([a, b]) => `<path d="M${nodes[a]}L${nodes[b]}" stroke="#8d74d6" stroke-width="1.6" opacity=".75"/>`).join('')}
${nodes.map(([x, y], i) => `<circle class="rf-node" style="animation-delay:${-i * .27}s" cx="${x}" cy="${y}" r="5" fill="${['#6fe7e0', '#b49aff', '#ff8fc0'][i % 3]}"/>`).join('')}
<circle cx="50" cy="51" r="27" fill="#1b1538"/><g class="rf-look"><g class="rf-eyes"><ellipse cx="39" cy="47" rx="5" ry="8" fill="#fff"/><ellipse cx="61" cy="47" rx="5" ry="8" fill="#fff"/></g>
<path class="rf-smile" d="M44 62q6 5 12 0" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><ellipse class="rf-talk" cx="50" cy="64" rx="5.5" ry="5" fill="#fff"/><path class="rf-think" d="M45 64h10" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/></g></g>${dots}</svg>`;
  const face = () => `<span class="rf-pair">${halo()}${neural()}</span>`;
  const halo = () => {
    const id = 'rf-grad-' + (++count); // each copy needs its own gradient id
    return `<svg class="raya-face rf-halo-face" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6fe7e0"/><stop offset=".5" stop-color="#a78aff"/><stop offset="1" stop-color="#ff8fc0"/></linearGradient></defs>
<g class="rf-body"><circle cx="50" cy="50" r="43" fill="#0c0b18"/><g opacity=".3"><circle class="rf-halo" cx="50" cy="50" r="45" fill="none" stroke="#a78aff" stroke-width="9"/></g>
<circle class="rf-ring" cx="50" cy="50" r="43" fill="none" stroke="url(#${id})" stroke-width="5" stroke-linecap="round" stroke-dasharray="190 80"/>
<circle class="rf-ring2" cx="50" cy="50" r="35" fill="none" stroke="#6fe7e0" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="30 190"/>
${features}</g>${dots}</svg>`;
  };
  const slot = () => { const s = document.createElement('span'); s.className = 'raya-slot'; s.innerHTML = face(); return s; };

  // Put the face on the corner button, the "Talk to my agent Raya" buttons and the chat title.
  const bot = document.getElementById('bot'), chat = document.getElementById('chat');
  bot.innerHTML = face();
  bot.classList.add('has-face');
  document.querySelectorAll('[data-chat]').forEach(b => {
    b.textContent = b.textContent.replace('✦', '').trim();
    b.prepend(slot());
    b.classList.add('has-face');
  });
  const name = chat.querySelector(':scope > b'), role = name.nextElementSibling;
  const title = document.createElement('div'), words = document.createElement('div');
  title.className = 'raya-title';
  name.before(title);
  name.textContent = 'Raya';
  words.append(name, role);
  title.append(slot(), words);

  // Thinking and talking states
  let timer;
  const root = document.documentElement;
  const RayaFace = window.RayaFace = {
    voice: false,
    startThinking() { clearTimeout(timer); root.classList.remove('raya-talking'); root.classList.add('raya-thinking'); lookAt(); },
    stopThinking() { root.classList.remove('raya-thinking'); },
    startTalking() { clearTimeout(timer); RayaFace.stopThinking(); root.classList.add('raya-talking'); },
    stopTalking() {
      clearTimeout(timer);
      root.classList.remove('raya-talking');
      if (document.querySelector('.msg.pending')) RayaFace.startThinking(); // another question is still waiting
    },
    // Neural mind for AI questions, Neon halo for everything else.
    setTopic(question) { root.classList.toggle('raya-ai', AI_TOPICS.test(question)); },
    // Without a voice, talk for roughly as long as the message takes to say.
    talkFor(text) {
      RayaFace.stopThinking();
      if (RayaFace.voice) return;
      RayaFace.startTalking();
      timer = setTimeout(RayaFace.stopTalking, Math.min(8000, Math.max(1500, text.length * 50)));
    }
  };

  // In the chat window and the Intelligence Lab: a question picks the face,
  // the waiting bubble makes her think, and a reply makes her talk.
  new MutationObserver(list => {
    for (const { addedNodes } of list) for (const n of addedNodes)
      if (n.nodeType === 1 && n.matches('.msg'))
        n.matches('.user') ? RayaFace.setTopic(n.textContent) : n.matches('.pending') ? RayaFace.startThinking() : RayaFace.talkFor(n.textContent);
  }).observe(document.body, { childList: true, subtree: true });

  // She also says her greeting the first time the chat opens; closing the chat resets her.
  let greeted = false, wasHidden = chat.hidden;
  new MutationObserver(() => {
    if (chat.hidden === wasHidden) return; // only when it really opens or closes
    wasHidden = chat.hidden;
    if (chat.hidden) { RayaFace.stopTalking(); RayaFace.stopThinking(); RayaFace.setTopic(''); }
    else if (chat.querySelector('.msg.pending')) RayaFace.startThinking();
    else if (!greeted) { greeted = true; RayaFace.talkFor(chat.querySelector('.msg').textContent); }
  }).observe(chat, { attributes: true, attributeFilter: ['hidden'] });

  // Eyes follow the mouse, glance around when it is still, and look up while thinking.
  let lastMove = 0;
  const lookAt = (x, y) => document.querySelectorAll('.rf-look').forEach(g => {
    const r = g.ownerSVGElement.getBoundingClientRect();
    if (!r.width) return;
    if (root.classList.contains('raya-thinking')) { g.style.transform = 'translate(3px,-5px)'; return; }
    const dx = x - r.x - r.width / 2, dy = y - r.y - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160) * 5;
    g.style.transform = `translate(${dx / d * k}px,${dy / d * k}px)`;
  });
  addEventListener('pointermove', e => { lastMove = Date.now(); lookAt(e.clientX, e.clientY); });
  setInterval(() => {
    if (Date.now() - lastMove > 2500 && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      lookAt(Math.random() * innerWidth, Math.random() * innerHeight);
  }, 2400);
})();
