const words = [
  {w: 'apple', m: 'quả táo', icon: '🍎'},
  {w: 'cat', m: 'con mèo', icon: '🐱'},
  {w: 'dog', m: 'con chó', icon: '🐶'},
  {w: 'book', m: 'sách', icon: '📚'},
  {w: 'car', m: 'xe', icon: '🚗'},
  {w: 'sun', m: 'mặt trời', icon: '☀️'},
  {w: 'milk', m: 'sữa', icon: '🥛'},
  {w: 'bird', m: 'con chim', icon: '🐦'},
  {w: 'fish', m: 'con cá', icon: '🐟'},
  {w: 'chair', m: 'ghế', icon: '🪑'}
];

const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const startScreen = document.getElementById('startScreen');
const questionArea = document.getElementById('questionArea');
const resultScreen = document.getElementById('resultScreen');
const wordEl = document.getElementById('word');
const choicesEl = document.getElementById('choices');
const progressEl = document.getElementById('progress');
const scoreEl = document.getElementById('score');
const finalText = document.getElementById('finalText');

let pool = [];
let current = 0;
let score = 0;
let qlist = [];

function shuffle(a){
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

function pickQuestions(){
  const copy = words.slice();
  shuffle(copy);
  qlist = copy.slice(0,5);
}

function startGame(){
  startScreen.classList.add('hidden');
  resultScreen.classList.add('hidden');
  questionArea.classList.remove('hidden');
  current = 0; score = 0; updateScore();
  pickQuestions();
  renderQuestion();
}

function updateScore(){ scoreEl.textContent = `Score: ${score}`; }

function renderQuestion(){
  const q = qlist[current];
  progressEl.textContent = `Câu ${current+1} / ${qlist.length}`;
  wordEl.textContent = q.w;
  document.getElementById('icon').textContent = q.icon || '🧩';
  feedbackEl.textContent = '';
  document.getElementById('nextBtn').style.display = 'none';
  choicesEl.innerHTML = '';
  updateProgressBar();
  // prepare options: correct + 3 random meanings (short words)
  const others = words.filter(x=> x.w !== q.w).map(x=>x.m);
  shuffle(others);
  const opts = [q.m, others[0], others[1], others[2]];
  shuffle(opts);

  const letters = ['A','B','C','D'];
  opts.forEach((text,idx)=>{
    const btn = document.createElement('button');
    btn.className = 'choice';
    btn.type = 'button';
    btn.setAttribute('data-answer', text);
    if(text === q.m) btn.setAttribute('data-correct','true');
    btn.innerHTML = `<span class="letter">${letters[idx]}</span><span class="txt">${text}</span>`;
    btn.addEventListener('click', ()=> handleChoice(btn, text === q.m, q.m));
    btn.addEventListener('click', ()=> btn.classList.add('pop'));
    btn.addEventListener('animationend', ()=> btn.classList.remove('pop'));
    choicesEl.appendChild(btn);
  });
}

function handleChoice(btn, isCorrect, correctText){
  if(btn.classList.contains('disabled')) return;
  const nextBtn = document.getElementById('nextBtn');
  const q = qlist[current];
  if(isCorrect){
    btn.classList.add('correct','disabled');
    disableAllChoices();
    feedbackEl.textContent = 'Chính xác!';
    score++;
    updateScore();
    animateScore();
    launchConfetti();
    // auto move to next after short delay
    setTimeout(()=>{
      current++;
      if(current < qlist.length) renderQuestion();
      else showResult();
    },700);
  } else {
    btn.classList.add('wrong','disabled');
    // reveal correct answer
    const all = choicesEl.querySelectorAll('button');
    all.forEach(b=>{
      if(b.getAttribute('data-correct') === 'true') b.classList.add('correct');
      b.classList.add('disabled');
    });
    feedbackEl.textContent = `Sai — Đáp án đúng: ${correctText}`;
    nextBtn.style.display = 'inline-block';
  }
}

function updateProgressBar(){
  const fill = document.getElementById('progressFill');
  if(!fill || !qlist.length) return;
  const percent = Math.round((current) / qlist.length * 100);
  fill.style.width = percent + '%';
}

function animateScore(){
  scoreEl.classList.add('score-pop');
  setTimeout(()=> scoreEl.classList.remove('score-pop'), 380);
}

function launchConfetti(){
  const container = document.createElement('div');
  container.className = 'confetti';
  document.body.appendChild(container);
  const colors = ['#ffd166','#06d6a0','#ef476f','#118ab2','#ffd6a5'];
  const count = 18;
  for(let i=0;i<count;i++){
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.background = colors[i % colors.length];
    el.style.left = (50 + (Math.random()*160-80)) + 'px';
    el.style.top = (120 + Math.random()*20) + 'px';
    el.style.transform = `translateX(${Math.random()*40-20}px) rotate(${Math.random()*360}deg)`;
    el.style.animationDelay = (Math.random()*120) + 'ms';
    container.appendChild(el);
  }
  setTimeout(()=> container.remove(), 1200);
}

function disableAllChoices(){
  const btns = choicesEl.querySelectorAll('button');
  btns.forEach(b=> b.classList.add('disabled'));
}

function showResult(){
  questionArea.classList.add('hidden');
  resultScreen.classList.remove('hidden');
  finalText.textContent = `Bạn trả lời đúng ${score} / ${qlist.length}`;
}

startBtn.addEventListener('click', ()=> startGame());
restartBtn.addEventListener('click', ()=>{
  startScreen.classList.remove('hidden');
  resultScreen.classList.add('hidden');
});

const feedbackEl = document.getElementById('feedback');
document.getElementById('nextBtn').addEventListener('click', ()=>{
  document.getElementById('nextBtn').style.display = 'none';
  current++;
  if(current < qlist.length) renderQuestion();
  else showResult();
});

// keyboard: 1-4 map to choices
window.addEventListener('keydown',(e)=>{
  if(questionArea.classList.contains('hidden')) return;
  const keyMap = {'1':0,'2':1,'3':2,'4':3};
  if(e.key in keyMap){
    const idx = keyMap[e.key];
    const btn = choicesEl.querySelectorAll('button')[idx];
    if(btn) btn.click();
  }
});

// lightweight: pre-shuffle pool to avoid GC spikes on first run
pool = shuffle(words.slice());
