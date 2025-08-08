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
    const audioToggleBtns = document.querySelectorAll('.audio-toggle-btn'); 

    // --- ÁUDIO DO JOGO ---
    const backgroundMusic = new Audio('audio/lefestin3.mp3'); 
    backgroundMusic.loop = true;
    backgroundMusic.volume = 0.1;
    let musicStarted = false;

    // --- ESTADO DO JOGO ---
    let score = 0;
    let currentModule = 1;
    let currentChallengeIndex = 0;
    let moduleStatus = { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false };
    let confettiAnimationId;

    // --- DESAFIOS ---
    const challenges = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
    challenges[1] = [ { num: 2, den: 3 }, { num: 3, den: 4 }, { num: 1, den: 2 } ];
    challenges[2] = [ { target: { num: 1, den: 2 }, tool: { num: 1, den: 4 } }, { target: { num: 2, den: 3 }, tool: { num: 1, den: 6 } }, { target: { num: 1, den: 1 }, tool: { num: 1, den: 3 } } ];
    challenges[3] = [ { term1: { num: 1, den: 4 }, term2: { num: 2, den: 4 } }, { term1: { num: 1, den: 3 }, term2: { num: 1, den: 3 } }, { term1: { num: 2, den: 6 }, term2: { num: 3, den: 6 } } ];
    challenges[4] = [ { frac1: { num: 1, den: 4 }, frac2: { num: 1, den: 3 } }, { frac1: { num: 3, den: 5 }, frac2: { num: 2, den: 5 } }, { frac1: { num: 3, den: 4 }, frac2: { num: 5, den: 6 } } ];
    challenges[5] = [ { original: { num: 2, den: 4 }, answer: { num: 1, den: 2 } }, { original: { num: 6, den: 8 }, answer: { num: 3, den: 4 } }, { original: { num: 3, den: 9 }, answer: { num: 1, den: 3 } } ];
    challenges[6] = [
        { total: 8, fraction: { num: 1, den: 4 }, item: '🍪' },
        { total: 9, fraction: { num: 2, den: 3 }, item: '🍓' },
        { total: 10, fraction: { num: 3, den: 5 }, item: '🍬' }
    ];
    
    // --- ELEMENTOS E ESTADOS DOS MÓDULOS ---
    const gameAreaM1 = document.getElementById('game-area-m1'), 
          resetM1Button = document.getElementById('reset-m1-button'),
          confirmCutsBtnM1 = document.getElementById('confirm-cuts-btn-m1');
    let slicesM1 = 1;
    let paintedSlicesM1 = new Set();
    let module1Phase = 'cutting';

    const toolCupM2 = document.getElementById('tool-cup-m2'), fillLevelM2 = document.getElementById('fill-level-m2'), bowlTextM2 = document.getElementById('bowl-text-m2'), resetM2Button = document.getElementById('reset-m2-button');
    let clicksM2 = 0;
    
    const ingredientsM3 = document.getElementById('ingredients-m3'), 
          answerOptionsM3 = document.getElementById('answer-options-m3'), 
          mixingBowlM3 = document.getElementById('mixing-bowl-m3'),
          resetM3Button = document.getElementById('reset-m3-button');
    let selectedAnswerM3 = null;

    const comparisonContainerM4 = document.getElementById('comparison-container-m4');
    let selectedAnswerM4 = null;
    const gameAreaM5 = document.getElementById('game-area-m5'), answerOptionsM5 = document.getElementById('answer-options-m5');
    let selectedAnswerM5 = null;
    
    const discreteItemsContainerM6 = document.getElementById('discrete-items-container-m6'),
          resetM6Button = document.getElementById('reset-m6-button');
    let selectedItemsM6 = new Set();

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
        runConfettiAnimation();
    }
    
    function resetGame() { 
        if (confettiAnimationId) {
            cancelAnimationFrame(confettiAnimationId);
            const canvas = document.getElementById('confetti-canvas');
            if (canvas) {
                const ctx = canvas.getContext('2d');
                if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        }
        score = 0; 
        scoreDisplay.textContent = score; 
        moduleStatus = { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false }; 
        showMainMenu(); 
    }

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

    function loadLevel() { feedbackText.textContent = ''; checkButton.disabled = false; const challenge = challenges[currentModule][currentChallengeIndex]; switch (currentModule) { case 1: setupModule1(challenge); break; case 2: setupModule2(challenge); break; case 3: setupModule3(challenge); break; case 4: setupModule4(challenge); break; case 5: setupModule5(challenge); break; case 6: setupModule6(challenge); break; } }
    function handleCorrectAnswer() { feedbackText.textContent = 'Perfeito! Receita correta!'; feedbackText.className = 'correct'; score += 10; scoreDisplay.textContent = score; checkButton.disabled = true; setTimeout(() => { currentChallengeIndex++; if (currentChallengeIndex >= challenges[currentModule].length) { feedbackText.textContent = `Módulo ${currentModule} Concluído! Excelente!`; moduleStatus[currentModule] = true; checkButton.disabled = true; setTimeout(() => { if (checkAllModulesCompleted()) { showCompletionScreen(); } else { showMainMenu(); } }, 2000); } else { loadLevel(); } }, 2000); }
    function handleIncorrectAnswer(message) { feedbackText.innerHTML = message; feedbackText.className = 'incorrect'; }
    function checkAnswer() { switch (currentModule) { case 1: checkAnswerM1(); break; case 2: checkAnswerM2(); break; case 3: checkAnswerM3(); break; case 4: checkAnswerM4(); break; case 5: checkAnswerM5(); break; case 6: checkAnswerM6(); break; } }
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
        if (slicesM1 === c.den) {
            module1Phase = 'painting';
            // ATUALIZADO: Instrução mais desafiadora, sem dar a resposta do numerador.
            instructionText.innerHTML = `Ótimo! Agora que a pizza tem ${c.den} fatias, pinte os pedaços necessários para formar a fração <b>${c.num}/${c.den}</b>.`;
            confirmCutsBtnM1.classList.add('hidden');
            feedbackText.textContent = '';
        } else {
            feedbackText.innerHTML = `A receita pede ${c.den} fatias, mas você cortou ${slicesM1}. Tente novamente!`;
            feedbackText.className = 'incorrect';
        }
    }
    function checkAnswerM1() {
        const c = challenges[currentModule][currentChallengeIndex];
        if (module1Phase === 'cutting') {
            handleIncorrectAnswer(`Você precisa confirmar os cortes antes de verificar.`);
            return;
        }
        const correctSlices = slicesM1 === c.den;
        const correctPaint = paintedSlicesM1.size === c.num;
        if (correctSlices && correctPaint) {
            handleCorrectAnswer();
        } else {
            if (paintedSlicesM1.size !== c.num) {
                handleIncorrectAnswer(`A receita pede <b>${c.num}/${c.den}</b>. Você pintou ${paintedSlicesM1.size} fatia(s), mas o correto é ${c.num}.`);
            } else {
                handleIncorrectAnswer('Algo não está certo. Tente cortar a pizza novamente.');
            }
        }
    }

    // --- LÓGICA MÓDULO 2 ---
    function setupModule2(c){ instructionText.innerHTML = `A receita pede ${c.target.num}/${c.target.den} de xícara.`; toolCupM2.textContent = `${c.tool.num}/${c.tool.den}`; resetBowlM2(); }
    function resetBowlM2(){ clicksM2=0; fillLevelM2.style.height='0%'; bowlTextM2.textContent='0'; feedbackText.textContent = ''; }
    
    function addMeasurementM2() {
        clicksM2++;
        const c = challenges[currentModule][currentChallengeIndex];
        const currentNum = clicksM2 * c.tool.num;
        const currentDen = c.tool.den;
        const fillPercentage = (currentNum / currentDen) * 100;
        fillLevelM2.style.height = `${fillPercentage}%`;
        const common = gcd(currentNum, currentDen);
        bowlTextM2.textContent = `${currentNum / common}/${currentDen / common}`;
    }

    function checkAnswerM2(){ const c = challenges[currentModule][currentChallengeIndex]; const correctClicks = (c.target.num / c.target.den) / (c.tool.num / c.tool.den); if (clicksM2 === correctClicks) { handleCorrectAnswer(); } else if (clicksM2 < correctClicks) { handleIncorrectAnswer(`Ainda não é o suficiente. Adicione mais um pouco!`); } else { handleIncorrectAnswer(`Opa, passou da conta! É melhor usar o botão "Limpar".`); } }
    
    // --- LÓGICA MÓDULO 3 ---
    function setupModule3(c) {
        instructionText.innerHTML = `Misture os ingredientes. Qual o total?`;
        selectedAnswerM3 = null;
        mixingBowlM3.innerHTML = '';
        ingredientsM3.innerHTML = '';
        feedbackText.textContent = '';

        const b1 = document.createElement('button');
        b1.textContent = `+ ${c.term1.num}/${c.term1.den} Leite`;
        b1.className = 'ingredient-btn';
        b1.onclick = () => addIngredientM3(c.term1, b1, 'milk');

        const b2 = document.createElement('button');
        b2.textContent = `+ ${c.term2.num}/${c.term2.den} Chocolate`;
        b2.className = 'ingredient-btn';
        b2.onclick = () => addIngredientM3(c.term2, b2, 'chocolate');

        ingredientsM3.append(b1, b2);
        generateAnswerOptionsM3();
    }

    function addIngredientM3(fraction, button, type) {
        const layer = document.createElement('div');
        layer.className = 'ingredient-layer';
        layer.style.height = `${(fraction.num / fraction.den) * 100}%`;
        const milkColor = '#fdf5e6';
        const chocolateColor = '#5D4037';
        layer.style.backgroundColor = (type === 'milk') ? milkColor : chocolateColor;
        mixingBowlM3.appendChild(layer);
        button.disabled = true;
    }

    function generateAnswerOptionsM3(){ answerOptionsM3.innerHTML=''; const c=challenges[currentModule][currentChallengeIndex],cN=c.term1.num+c.term2.num,cD=c.term1.den,o=new Set([`${cN}/${cD}`]); while(o.size<3){const rN=Math.floor(Math.random()*7)+1; if(rN!==cN){o.add(`${rN}/${cD}`);}} [...o].sort(()=>Math.random()-0.5).forEach(opt=>{const b=document.createElement('button');b.textContent=opt;b.className='answer-btn';b.onclick=()=>{selectedAnswerM3=opt;document.querySelectorAll('#answer-options-m3 .answer-btn').forEach(x=>x.style.border='none');b.style.border='3px solid #005f48';};answerOptionsM3.appendChild(b);});}
    function checkAnswerM3(){ if (!selectedAnswerM3) { handleIncorrectAnswer("Você precisa escolher uma das opções."); return; } const c = challenges[currentModule][currentChallengeIndex]; const correctNum = c.term1.num + c.term2.num; const correctDen = c.term1.den; const correctAnswer = `${correctNum}/${correctDen}`; if (selectedAnswerM3 === correctAnswer) { handleCorrectAnswer(); } else { handleIncorrectAnswer("Dica: para somar, mantenha o número de baixo e some os de cima."); } }

    // --- LÓGICA MÓDULO 4 ---
    function setupModule4(c) { instructionText.innerHTML = `Qual ingrediente tem a <b>maior</b> quantidade?`; comparisonContainerM4.innerHTML = ''; selectedAnswerM4 = null; [c.frac1, c.frac2].sort(()=> Math.random() - 0.5).forEach((frac) => { const display = document.createElement('div'); display.className = 'fraction-display-m4'; display.dataset.value = `${frac.num}/${frac.den}`; const text = document.createElement('p'); text.className = 'fraction-text-m4'; text.textContent = `${frac.num}/${frac.den}`; const bar = document.createElement('div'); bar.className = 'fraction-bar-m4'; const fill = document.createElement('div'); fill.className = 'fraction-fill-m4'; fill.style.height = `${(frac.num / frac.den) * 100}%`; bar.appendChild(fill); display.append(bar, text); comparisonContainerM4.appendChild(display); display.addEventListener('click', () => { selectedAnswerM4 = frac; document.querySelectorAll('.fraction-display-m4').forEach(el => el.classList.remove('selected-fraction')); display.classList.add('selected-fraction'); }); }); }
    function checkAnswerM4() { if (!selectedAnswerM4) { handleIncorrectAnswer("Você precisa escolher uma fração!"); return; } const c = challenges[currentModule][currentChallengeIndex]; const val1 = c.frac1.num / c.frac1.den; const val2 = c.frac2.num / c.frac2.den; const correctAnsw = val1 > val2 ? c.frac1 : c.frac2; if (selectedAnswerM4.num === correctAnsw.num && selectedAnswerM4.den === correctAnsw.den) { handleCorrectAnswer(); } else { handleIncorrectAnswer("Dica: observe bem as barras. Qual delas está mais cheia?"); } }

    // --- LÓGICA MÓDULO 5 ---
    function setupModule5(c) { instructionText.innerHTML = `Simplifique a receita: <b>${c.original.num}/${c.original.den}</b>`; gameAreaM5.innerHTML = ''; gameAreaM5.setAttribute('viewBox', '0 0 200 200'); selectedAnswerM5 = null; const { num, den } = c.original; const cX = 100, cY = 100, r = 95; for (let i = 0; i < den; i++) { const startAngle = (i / den) * 2 * Math.PI - Math.PI / 2; const endAngle = ((i + 1) / den) * 2 * Math.PI - Math.PI / 2; const x1 = cX + r * Math.cos(startAngle); const y1 = cY + r * Math.sin(startAngle); const x2 = cX + r * Math.cos(endAngle); const y2 = cY + r * Math.sin(endAngle); const pathData = `M ${cX},${cY} L ${x1},${y1} A ${r},${r} 0 0,1 ${x2},${y2} Z`; const slice = document.createElementNS("http://www.w3.org/2000/svg", "path"); slice.setAttribute("d", pathData); slice.setAttribute("class", i < num ? "pizza-slice-fill" : "pizza-slice-base"); gameAreaM5.appendChild(slice); } answerOptionsM5.innerHTML = ''; const correctAnswer = `${c.answer.num}/${c.answer.den}`; const options = new Set([correctAnswer]); while (options.size < 4) { const randomDen = Math.floor(Math.random() * 8) + 2; const randomNum = Math.floor(Math.random() * (randomDen -1)) + 1; const commonDivisor = gcd(randomNum, randomDen); const newOption = `${randomNum/commonDivisor}/${randomDen/commonDivisor}`; if (newOption !== `${c.original.num}/${c.original.den}`) { options.add(newOption); } } [...options].sort(()=>Math.random()-0.5).forEach(opt => { const btn = document.createElement('button'); btn.textContent = opt; btn.className = 'answer-btn'; btn.onclick = () => { selectedAnswerM5 = opt; document.querySelectorAll('#answer-options-m5 .answer-btn').forEach(b => b.classList.remove('selected')); btn.classList.add('selected'); }; answerOptionsM5.appendChild(btn); }); }
    function checkAnswerM5() { if (!selectedAnswerM5) { handleIncorrectAnswer("Escolha uma opção para simplificar a fração!"); return; } const c = challenges[currentModule][currentChallengeIndex]; const correctAnswer = `${c.answer.num}/${c.answer.den}`; if (selectedAnswerM5 === correctAnswer) { handleCorrectAnswer(); } else { handleIncorrectAnswer("Dica: Tente achar o maior número que divide o de cima e o de baixo."); } }

    // --- LÓGICA MÓDULO 6 ---
    function setupModule6(c) {
        instructionText.innerHTML = `O Chef precisa de <b>${c.fraction.num}/${c.fraction.den}</b> do total de ${c.item}.<br><small>Clique para selecionar a quantidade correta.</small>`;
        discreteItemsContainerM6.innerHTML = '';
        selectedItemsM6.clear();
        feedbackText.textContent = '';

        for (let i = 0; i < c.total; i++) {
            const item = document.createElement('div');
            item.className = 'discrete-item';
            item.textContent = c.item;
            item.dataset.id = i;

            item.addEventListener('click', () => {
                if (selectedItemsM6.has(i)) {
                    selectedItemsM6.delete(i);
                    item.classList.remove('selected');
                } else {
                    selectedItemsM6.add(i);
                    item.classList.add('selected');
                }
            });
            discreteItemsContainerM6.appendChild(item);
        }
        discreteItemsContainerM6.appendChild(resetM6Button);
    }

    function checkAnswerM6() {
        const c = challenges[currentModule][currentChallengeIndex];
        const correctAmount = (c.total / c.fraction.den) * c.fraction.num;

        if (selectedItemsM6.size === correctAmount) {
            handleCorrectAnswer();
        } else if (selectedItemsM6.size < correctAmount) {
            handleIncorrectAnswer(`Ainda falta selecionar alguns itens.`);
        } else {
            handleIncorrectAnswer(`Opa, você selecionou itens a mais!`);
        }
    }

    // --- Lógica da animação de confetes ---
    function runConfettiAnimation() {
        const canvas = document.getElementById('confetti-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const container = canvas.parentElement;

        canvas.width = container.offsetWidth;
        canvas.height = container.offsetHeight;

        const confettiPieces = [];
        const numberOfPieces = 200;
        const colors = ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc34a', '#ffeb3b', '#ffc107', '#ff9800'];

        function ConfettiPiece() {
            this.x = Math.random() * canvas.width;
            this.y = -Math.random() * canvas.height * 0.5;
            this.size = Math.random() * 6 + 4;
            this.speedY = Math.random() * 2 + 1;
            this.speedX = Math.random() * 2 - 1;
            this.gravity = 0.05;
            this.rotation = Math.random() * 360;
            this.rotationSpeed = Math.random() * 10 - 5;
            this.color = colors[Math.floor(Math.random() * colors.length)];
        }

        ConfettiPiece.prototype.update = function() {
            this.speedY += this.gravity;
            this.y += this.speedY;
            this.x += this.speedX;
            this.rotation += this.rotationSpeed;
        };

        ConfettiPiece.prototype.draw = function() {
            ctx.save();
            ctx.translate(this.x + this.size / 2, this.y + this.size / 2);
            ctx.rotate(this.rotation * Math.PI / 180);
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
            ctx.restore();
        };

        for (let i = 0; i < numberOfPieces; i++) {
            confettiPieces.push(new ConfettiPiece());
        }

        function animateConfetti() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            let piecesOnScreen = false;
            confettiPieces.forEach(piece => {
                piece.update();
                piece.draw();
                if (piece.y < canvas.height) {
                    piecesOnScreen = true;
                }
            });

            if (piecesOnScreen) {
                confettiAnimationId = requestAnimationFrame(animateConfetti);
            } else {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        }

        if (confettiAnimationId) {
            cancelAnimationFrame(confettiAnimationId);
        }
        animateConfetti();
    }


    // --- INICIALIZAÇÃO E EVENT LISTENERS ---
    startStoryBtn.addEventListener('click', () => {
        if (!musicStarted) {
            backgroundMusic.play().catch(error => {
                console.log("A reprodução de áudio requer interação do usuário.", error);
            });
            musicStarted = true;
        }
        showMainMenu();
    });

    audioToggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            backgroundMusic.muted = !backgroundMusic.muted;
            audioToggleBtns.forEach(b => {
                b.textContent = backgroundMusic.muted ? '🔇' : '🔊';
            });
        });
    });

    moduleSelection.addEventListener('click', (e) => { if (e.target.classList.contains('module-btn')) { startGame(e.target.dataset.module); } });
    backToMenuBtn.addEventListener('click', showMainMenu);
    checkButton.addEventListener('click', checkAnswer);
    playAgainBtn.addEventListener('click', resetGame);
    
    // Listeners dos módulos
    gameAreaM1.addEventListener('click', handlePizzaClickM1);
    resetM1Button.addEventListener('click', () => setupModule1(challenges[currentModule][currentChallengeIndex]));
    confirmCutsBtnM1.addEventListener('click', confirmCutsAction);

    toolCupM2.addEventListener('click', addMeasurementM2);
    resetM2Button.addEventListener('click', resetBowlM2);
    
    resetM3Button.addEventListener('click', () => setupModule3(challenges[currentModule][currentChallengeIndex]));

    resetM6Button.addEventListener('click', () => setupModule6(challenges[currentModule][currentChallengeIndex]));

    showIntroScreen();
});