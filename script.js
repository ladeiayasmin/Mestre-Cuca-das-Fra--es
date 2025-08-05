document.addEventListener('DOMContentLoaded', () => {

    // --- ELEMENTOS GLOBAIS ---
    const introScreen = document.getElementById('intro-screen');
    const startStoryBtn = document.getElementById('start-story-btn');
    const mainMenu = document.getElementById('main-menu');
    const gameContainer = document.getElementById('game-container');
    const moduleSelection = document.getElementById('module-selection');
    const backToMenuBtn = document.getElementById('back-to-menu-btn');
    const instructionText = document.getElementById('instruction-text');
    const checkButton = document.getElementById('check-button');
    const feedbackText = document.getElementById('feedback-text');
    const scoreDisplay = document.getElementById('score');
    const completionScreen = document.getElementById('completion-screen');
    const finalScore = document.getElementById('final-score');
    const playAgainBtn = document.getElementById('play-again-btn');

    // --- ÁUDIO DO JOGO ---
    const backgroundMusic = new Audio('audio/lefestin.mp3');
    backgroundMusic.loop = true;
    backgroundMusic.volume = 0.1;
    let musicStarted = false; // Variável para controlar se a música já começou

    // --- ESTADO DO JOGO ---
    let score = 0;
    let currentModule = 1;
    let currentChallengeIndex = 0;
    let moduleStatus = { 1: false, 2: false, 3: false, 4: false, 5: false };

    // --- DESAFIOS ---
    const challenges = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    challenges[1] = [ { num: 2, den: 3 }, { num: 3, den: 4 }, { num: 1, den: 2 } ];
    challenges[2] = [ { target: { num: 1, den: 2 }, tool: { num: 1, den: 4 } }, { target: { num: 2, den: 3 }, tool: { num: 1, den: 6 } }, { target: { num: 1, den: 1 }, tool: { num: 1, den: 3 } } ];
    challenges[3] = [ { term1: { num: 1, den: 4 }, term2: { num: 2, den: 4 } }, { term1: { num: 1, den: 3 }, term2: { num: 1, den: 3 } }, { term1: { num: 2, den: 6 }, term2: { num: 3, den: 6 } } ];
    challenges[4] = [ { frac1: { num: 1, den: 4 }, frac2: { num: 1, den: 3 } }, { frac1: { num: 3, den: 5 }, frac2: { num: 2, den: 5 } }, { frac1: { num: 3, den: 4 }, frac2: { num: 5, den: 6 } } ];
    challenges[5] = [ { original: { num: 2, den: 4 }, answer: { num: 1, den: 2 } }, { original: { num: 6, den: 8 }, answer: { num: 3, den: 4 } }, { original: { num: 3, den: 9 }, answer: { num: 1, den: 3 } } ];
    
    // --- ELEMENTOS E ESTADOS DOS MÓDULOS ---
    const gameAreaM1 = document.getElementById('game-area-m1'), 
          resetM1Button = document.getElementById('reset-m1-button'),
          confirmCutsBtnM1 = document.getElementById('confirm-cuts-btn-m1');
    let slicesM1 = 1;
    let paintedSlicesM1 = new Set();
    let module1Phase = 'cutting';

    const toolCupM2 = document.getElementById('tool-cup-m2'), fillLevelM2 = document.getElementById('fill-level-m2'), bowlTextM2 = document.getElementById('bowl-text-m2'), resetM2Button = document.getElementById('reset-m2-button');
    let clicksM2 = 0;
    const ingredientsM3 = document.getElementById('ingredients-m3'), answerOptionsM3 = document.getElementById('answer-options-m3'), fillLevelM3 = document.getElementById('fill-level-m3');
    let sumM3 = { num: 0, den: 1 }, selectedAnswerM3 = null;
    const comparisonContainerM4 = document.getElementById('comparison-container-m4');
    let selectedAnswerM4 = null;
    const gameAreaM5 = document.getElementById('game-area-m5'), answerOptionsM5 = document.getElementById('answer-options-m5');
    let selectedAnswerM5 = null;

    // --- FUNÇÕES DE GERENCIAMENTO DE TELA E JOGO ---
    function showIntroScreen() {
        introScreen.classList.remove('hidden');
        mainMenu.classList.add('hidden');
        gameContainer.classList.add('hidden');
        completionScreen.classList.add('hidden');
    }

    function showMainMenu() {
        introScreen.classList.add('hidden');
        mainMenu.classList.remove('hidden');
        gameContainer.classList.add('hidden');
        completionScreen.classList.add('hidden');
        updateMainMenuButtons();
    }
    function checkAllModulesCompleted() { return Object.values(moduleStatus).every(status => status === true); }
    function showCompletionScreen() {
        gameContainer.classList.add('hidden');
        mainMenu.classList.add('hidden');
        completionScreen.classList.remove('hidden');
        finalScore.textContent = score;
    }
    function resetGame() { score = 0; scoreDisplay.textContent = score; moduleStatus = { 1: false, 2: false, 3: false, 4: false, 5: false }; showMainMenu(); }
    function updateMainMenuButtons() { for (const modNum in moduleStatus) { const button = document.querySelector(`.module-btn[data-module="${modNum}"]`); if (moduleStatus[modNum]) { button.classList.add('completed'); } else { button.classList.remove('completed'); } } }
    
    function startGame(moduleNum) {
        mainMenu.classList.add('hidden');
        gameContainer.classList.remove('hidden');
        currentModule = parseInt(moduleNum);
        currentChallengeIndex = 0;
        
        document.querySelectorAll('.module-area').forEach(area => area.classList.add('hidden'));
        document.getElementById(`module-${currentModule}-area`).classList.remove('hidden');
        loadLevel();
    }

    function loadLevel() { feedbackText.textContent = ''; checkButton.disabled = false; const challenge = challenges[currentModule][currentChallengeIndex]; switch (currentModule) { case 1: setupModule1(challenge); break; case 2: setupModule2(challenge); break; case 3: setupModule3(challenge); break; case 4: setupModule4(challenge); break; case 5: setupModule5(challenge); break; } }
    function handleCorrectAnswer() { feedbackText.textContent = 'Perfeito! Receita correta!'; feedbackText.className = 'correct'; score += 10; scoreDisplay.textContent = score; currentChallengeIndex++; if (currentChallengeIndex >= challenges[currentModule].length) { feedbackText.textContent = `Módulo ${currentModule} Concluído! Excelente!`; moduleStatus[currentModule] = true; checkButton.disabled = true; setTimeout(() => { if (checkAllModulesCompleted()) { showCompletionScreen(); } else { showMainMenu(); } }, 3000); } else { setTimeout(loadLevel, 2000); } }
    function handleIncorrectAnswer(message) { feedbackText.textContent = message; feedbackText.className = 'incorrect'; }
    function checkAnswer() { switch (currentModule) { case 1: checkAnswerM1(); break; case 2: checkAnswerM2(); break; case 3: checkAnswerM3(); break; case 4: checkAnswerM4(); break; case 5: checkAnswerM5(); break; } }
    const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);

    // --- LÓGICA DO MÓDULO 1 ---
    function setupModule1(c) {
        slicesM1 = 1; paintedSlicesM1.clear(); module1Phase = 'cutting';
        instructionText.innerHTML = `Prepare <b>${c.num}/${c.den}</b>. <br><small>Primeiro, clique na pizza para cortar em ${c.den} fatias.</small>`;
        confirmCutsBtnM1.classList.add('hidden'); renderPizzaM1();
    }
    function renderPizzaM1() {
        gameAreaM1.innerHTML = ''; gameAreaM1.setAttribute('viewBox', '0 0 200 200');
        const cX = 100, cY = 100, r = 95;
        if (slicesM1 === 1) { const pizzaBase = document.createElementNS("http://www.w3.org/2000/svg", "circle"); pizzaBase.setAttribute("cx", cX); pizzaBase.setAttribute("cy", cY); pizzaBase.setAttribute("r", r); pizzaBase.setAttribute("class", "pizza-slice pizza-slice-base"); pizzaBase.dataset.sliceIndex = "0"; gameAreaM1.appendChild(pizzaBase);
        } else {
            for (let i = 0; i < slicesM1; i++) {
                const startAngle = (i / slicesM1) * 2 * Math.PI - Math.PI / 2; const endAngle = ((i + 1) / slicesM1) * 2 * Math.PI - Math.PI / 2;
                const x1 = cX + r * Math.cos(startAngle); const y1 = cY + r * Math.sin(startAngle); const x2 = cX + r * Math.cos(endAngle); const y2 = cY + r * Math.sin(endAngle);
                const pathData = `M ${cX},${cY} L ${x1},${y1} A ${r},${r} 0 0,1 ${x2},${y2} Z`;
                const slice = document.createElementNS("http://www.w3.org/2000/svg", "path"); slice.setAttribute("d", pathData); slice.dataset.sliceIndex = i;
                const sliceClass = paintedSlicesM1.has(i) ? 'pizza-slice-painted' : 'pizza-slice-base';
                slice.setAttribute("class", `pizza-slice ${sliceClass}`);
                gameAreaM1.appendChild(slice);
            }
        }
    }
    function handlePizzaClickM1(event) {
        const sliceIndex = parseInt(event.target.dataset.sliceIndex); if (isNaN(sliceIndex)) return;
        if (module1Phase === 'cutting') { if (slicesM1 >= 12) return; slicesM1++; confirmCutsBtnM1.classList.remove('hidden'); renderPizzaM1();
        } else if (module1Phase === 'painting') { if (paintedSlicesM1.has(sliceIndex)) { paintedSlicesM1.delete(sliceIndex); } else { paintedSlicesM1.add(sliceIndex); } renderPizzaM1(); }
    }
    function confirmCutsAction() {
        const c = challenges[currentModule][currentChallengeIndex];
        if (slicesM1 === c.den) { module1Phase = 'painting'; instructionText.innerHTML = `Ótimo! Agora pinte <b>${c.num}</b> fatia(s).`; confirmCutsBtnM1.classList.add('hidden'); feedbackText.textContent = '';
        } else { feedbackText.textContent = `A receita pede ${c.den} fatias, mas você cortou ${slicesM1}. Tente novamente!`; feedbackText.className = 'incorrect'; }
    }
    function checkAnswerM1() {
        const c = challenges[currentModule][currentChallengeIndex];
        if (module1Phase === 'cutting') { handleIncorrectAnswer(`Você precisa confirmar os cortes antes de verificar.`); return; }
        const correctSlices = slicesM1 === c.den;
        const correctPaint = paintedSlicesM1.size === c.num;
        if (correctSlices && correctPaint) { handleCorrectAnswer(); } else { if (paintedSlicesM1.size < c.num) { handleIncorrectAnswer(`Hmm, parece que falta pintar alguma fatia.`); } else { handleIncorrectAnswer(`Você pintou fatias a mais. Tente despintar alguma.`); } }
    }

    // --- LÓGICA MÓDULO 2 ---
    function setupModule2(c){ instructionText.innerHTML = `A receita pede ${c.target.num}/${c.target.den} de xícara.`; toolCupM2.textContent = `${c.tool.num}/${c.tool.den}`; resetBowlM2(); }
    function resetBowlM2(){ clicksM2=0; fillLevelM2.style.height='0%'; bowlTextM2.textContent='0'; }
    function addMeasurementM2(){ clicksM2++; const c=challenges[currentModule][currentChallengeIndex],currentAmount=clicksM2*(c.tool.num/c.tool.den),fillPercentage=Math.min(100,currentAmount*100); fillLevelM2.style.height=`${fillPercentage}%`; bowlTextM2.textContent=`${clicksM2*c.tool.num}/${c.tool.den}`; }
    function checkAnswerM2(){ const c = challenges[currentModule][currentChallengeIndex]; const correctClicks = (c.target.num / c.target.den) / (c.tool.num / c.tool.den); if (clicksM2 === correctClicks) { handleCorrectAnswer(); } else if (clicksM2 < correctClicks) { handleIncorrectAnswer(`Ainda não é o suficiente. Adicione mais um pouco!`); } else { handleIncorrectAnswer(`Opa, passou da conta! É melhor usar o botão "Limpar".`); } }
    
    // --- LÓGICA MÓDULO 3 ---
    function setupModule3(c){ instructionText.innerHTML = `Misture os ingredientes. Qual o total?`; sumM3={num:0,den:c.term1.den}; selectedAnswerM3=null; fillLevelM3.style.height='0%'; ingredientsM3.innerHTML=''; const b1=document.createElement('button');b1.textContent=`+ ${c.term1.num}/${c.term1.den} Leite`;b1.className='ingredient-btn';b1.onclick=()=>addIngredientM3(c.term1,b1); const b2=document.createElement('button');b2.textContent=`+ ${c.term2.num}/${c.term2.den} Chocolate`;b2.className='ingredient-btn';b2.onclick=()=>addIngredientM3(c.term2,b2); ingredientsM3.append(b1,b2); generateAnswerOptionsM3();}
    function addIngredientM3(f,b){ sumM3.num+=f.num; const tF=(sumM3.num/sumM3.den)*100; fillLevelM3.style.height=`${tF}%`; b.disabled=true;}
    function generateAnswerOptionsM3(){ answerOptionsM3.innerHTML=''; const c=challenges[currentModule][currentChallengeIndex],cN=c.term1.num+c.term2.num,cD=c.term1.den,o=new Set([`${cN}/${cD}`]); while(o.size<3){const rN=Math.floor(Math.random()*7)+1; if(rN!==cN){o.add(`${rN}/${cD}`);}} [...o].sort(()=>Math.random()-0.5).forEach(opt=>{const b=document.createElement('button');b.textContent=opt;b.className='answer-btn';b.onclick=()=>{selectedAnswerM3=opt;document.querySelectorAll('#answer-options-m3 .answer-btn').forEach(x=>x.style.border='none');b.style.border='3px solid #005f48';};answerOptionsM3.appendChild(b);});}
    function checkAnswerM3(){ if (!selectedAnswerM3) { handleIncorrectAnswer("Você precisa escolher uma das opções."); return; } const c = challenges[currentModule][currentChallengeIndex]; const correctNum = c.term1.num + c.term2.num; const correctDen = c.term1.den; const correctAnswer = `${correctNum}/${correctDen}`; if (selectedAnswerM3 === correctAnswer) { handleCorrectAnswer(); } else { handleIncorrectAnswer("Dica: para somar, mantenha o número de baixo e some os de cima."); } }

    // --- LÓGICA MÓDULO 4 ---
    function setupModule4(c) { instructionText.innerHTML = `Qual ingrediente tem a <b>maior</b> quantidade?`; comparisonContainerM4.innerHTML = ''; selectedAnswerM4 = null; [c.frac1, c.frac2].forEach((frac) => { const display = document.createElement('div'); display.className = 'fraction-display-m4'; display.dataset.value = `${frac.num}/${frac.den}`; const text = document.createElement('p'); text.className = 'fraction-text-m4'; text.textContent = `${frac.num}/${frac.den}`; const bar = document.createElement('div'); bar.className = 'fraction-bar-m4'; const fill = document.createElement('div'); fill.className = 'fraction-fill-m4'; fill.style.height = `${(frac.num / frac.den) * 100}%`; bar.appendChild(fill); display.append(bar, text); comparisonContainerM4.appendChild(display); display.addEventListener('click', () => { selectedAnswerM4 = frac; document.querySelectorAll('.fraction-display-m4').forEach(el => el.classList.remove('selected-fraction')); display.classList.add('selected-fraction'); }); }); }
    function checkAnswerM4() { if (!selectedAnswerM4) { handleIncorrectAnswer("Você precisa escolher uma fração!"); return; } const c = challenges[currentModule][currentChallengeIndex]; const val1 = c.frac1.num / c.frac1.den; const val2 = c.frac2.num / c.frac2.den; const correctAnsw = val1 > val2 ? c.frac1 : c.frac2; if (selectedAnswerM4.num === correctAnsw.num && selectedAnswerM4.den === correctAnsw.den) { handleCorrectAnswer(); } else { handleIncorrectAnswer("Dica: observe bem as barras. Qual delas está mais cheia?"); } }

    // --- LÓGICA MÓDULO 5 ---
    function setupModule5(c) { instructionText.innerHTML = `Simplifique a receita: <b>${c.original.num}/${c.original.den}</b>`; gameAreaM5.innerHTML = ''; gameAreaM5.setAttribute('viewBox', '0 0 200 200'); selectedAnswerM5 = null; const { num, den } = c.original; const cX = 100, cY = 100, r = 95; for (let i = 0; i < den; i++) { const startAngle = (i / den) * 2 * Math.PI - Math.PI / 2; const endAngle = ((i + 1) / den) * 2 * Math.PI - Math.PI / 2; const x1 = cX + r * Math.cos(startAngle); const y1 = cY + r * Math.sin(startAngle); const x2 = cX + r * Math.cos(endAngle); const y2 = cY + r * Math.sin(endAngle); const pathData = `M ${cX},${cY} L ${x1},${y1} A ${r},${r} 0 0,1 ${x2},${y2} Z`; const slice = document.createElementNS("http://www.w3.org/2000/svg", "path"); slice.setAttribute("d", pathData); slice.setAttribute("class", i < num ? "pizza-slice-fill" : "pizza-slice-base"); gameAreaM5.appendChild(slice); } answerOptionsM5.innerHTML = ''; const correctAnswer = `${c.answer.num}/${c.answer.den}`; const options = new Set([correctAnswer, `${c.original.num}/${c.original.den}`]); while (options.size < 4) { const randomDen = Math.floor(Math.random() * 8) + 2; const randomNum = Math.floor(Math.random() * (randomDen -1)) + 1; const commonDivisor = gcd(randomNum, randomDen); options.add(`${randomNum/commonDivisor}/${randomDen/commonDivisor}`); } [...options].sort(()=>Math.random()-0.5).forEach(opt => { const btn = document.createElement('button'); btn.textContent = opt; btn.className = 'answer-btn'; btn.onclick = () => { selectedAnswerM5 = opt; document.querySelectorAll('#answer-options-m5 .answer-btn').forEach(b => b.classList.remove('selected')); btn.classList.add('selected'); }; answerOptionsM5.appendChild(btn); }); }
    function checkAnswerM5() { if (!selectedAnswerM5) { handleIncorrectAnswer("Escolha uma opção para simplificar a fração!"); return; } const c = challenges[currentModule][currentChallengeIndex]; const correctAnswer = `${c.answer.num}/${c.answer.den}`; if (selectedAnswerM5 === correctAnswer) { handleCorrectAnswer(); } else { handleIncorrectAnswer("Dica: Tente achar o maior número que divide o de cima e o de baixo."); } }

    // --- INICIALIZAÇÃO E EVENT LISTENERS ---
    startStoryBtn.addEventListener('click', () => {
        // Toca a música e transiciona para o menu principal
        if (!musicStarted) {
            backgroundMusic.play().catch(error => {
                console.log("A reprodução de áudio requer interação do usuário.", error);
            });
            musicStarted = true;
        }
        showMainMenu();
    });

    moduleSelection.addEventListener('click', (e) => { if (e.target.classList.contains('module-btn')) { startGame(e.target.dataset.module); } });
    backToMenuBtn.addEventListener('click', showMainMenu);
    checkButton.addEventListener('click', checkAnswer);
    playAgainBtn.addEventListener('click', resetGame);
    
    gameAreaM1.addEventListener('click', handlePizzaClickM1);
    resetM1Button.addEventListener('click', () => setupModule1(challenges[currentModule][currentChallengeIndex]));
    confirmCutsBtnM1.addEventListener('click', confirmCutsAction);

    toolCupM2.addEventListener('click', addMeasurementM2);
    resetM2Button.addEventListener('click', resetBowlM2);

    // Inicia o jogo na tela de introdução
    showIntroScreen();
});