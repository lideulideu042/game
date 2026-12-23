
import {
    loadPlayerImages,
    setupPlayerControls,
    updatePlayer,
    isPlayerStunned,
    pausePlayer,
    resumePlayer,
    setPlayerControlsEnabled,
    resetPlayerPatterns,
    resetMomonga,
    startMomongaApproach,
    updateMomonga,
    clearSnowObstacle
} from "./player.js";

import {
    loadBackground,
    drawBackground,
    getDistanceMeters,
    resetBackgroundDistance
} from "./bg.js";

import {
    drawTimer,
    startTimer,
    pauseTimer,
    resumeTimer,
    isTimeUp
} from "./ui.js";

import {
    resetPatterns,
    updatePatterns
} from "./patterns.js";

import {
    loadStartScreen,
    drawStartScreen,
    handleStartScreenClick,
    updateStartScreenMouse
} from "./start.js";


// Canvas
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");


// 게임 설정
const targetDistance = 1000;
const momongaAppearDistance = 500;


// 학교 이미지
const schoolImage = new Image();

let schoolX = 0;
let schoolWidth = 0;
let schoolHeight = 0;

const schoolSpeed = 9;


// 성공 엔딩 배경
const schoolBackgroundImage = new Image();

let endingBackgroundX = 0;
let endingBackgroundWidth = 0;

const endingBackgroundSpeed = 0.1;


// 화면 크기 설정
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();


// 게임 상태
let gameState = "start";
let pausedFromState = "running";


// 카운트다운
let countdownStartTime = null;


// 모몽가 이벤트
let momongaEventStarted = false;
let momongaEventActive = false;


// 모몽가 대사
const momongaDialogues = [
    "어이! 왜 그렇게 허겁지겁 달려가냐?",
    "응? 그 모자, 꽤나 귀여워 보이잖아… 이리 내놔!",
    "급하다고? 그게 나랑 무슨 상관이지?",
    "뭐야? 왜 그렇게 땀을 흘리면서 쩔쩔매는 거냐? 재미없기는!",
    "흥, 됐다! 네 녀석에게 내 시간을 낭비할 순 없지! 저리 가!!!!!!!"
];

let currentDialogueIndex = 0;
let currentCharIndex = 0;


// 학교 이미지 로딩
function loadSchoolImage() {
    return new Promise((resolve, reject) => {

        schoolImage.onload = resolve;

        schoolImage.onerror = () => {
            reject(
                new Error(
                    "학교 이미지 로딩 실패: images/background/school.png"
                )
            );
        };

        schoolImage.src = "images/background/school.png";
    });
}


// 성공 엔딩 배경 로딩
function loadSchoolBackground() {
    return new Promise((resolve, reject) => {

        schoolBackgroundImage.onload = resolve;

        schoolBackgroundImage.onerror = () => {
            reject(
                new Error(
                    "성공 엔딩 배경 로딩 실패: images/background/schoolbg.png"
                )
            );
        };

        schoolBackgroundImage.src =
            "images/background/schoolbg.png";
    });
}


// 화면 어둡게 만들기
function drawOverlay(title, subtitle) {

    ctx.save();

    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = '50px "MyGameFont", sans-serif';

    ctx.fillText(
        title,
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.font = '22px "MyGameFont", sans-serif';

    ctx.fillText(
        subtitle,
        canvas.width / 2,
        canvas.height / 2 + 60
    );

    ctx.restore();
}


// 카운트다운 그리기
function drawGameCountdown(timestamp) {

    const elapsed = timestamp - countdownStartTime;

    let countdownText = "";

    if (elapsed < 1000) {
        countdownText = "3";

    } else if (elapsed < 2000) {
        countdownText = "2";

    } else if (elapsed < 3000) {
        countdownText = "1";

    } else {
        countdownText = "START!";
    }

    ctx.save();

    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = 'bold 90px "MyGameFont", sans-serif';

    ctx.strokeStyle = "#31576A";
    ctx.lineWidth = 7;
    ctx.lineJoin = "round";

    ctx.strokeText(
        countdownText,
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.fillStyle = "white";

    ctx.fillText(
        countdownText,
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.restore();
}


// 거리 표시
function drawDistance() {

    const distance = Math.floor(getDistanceMeters());

    ctx.save();

    ctx.fillStyle = "white";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = '24px "MyGameFont", sans-serif';

    ctx.fillText(
        `DISTANCE: ${distance}m / ${targetDistance}m`,
        30,
        70
    );

    ctx.restore();
}


// 대화창 그리기
function drawMomongaDialogue() {

    ctx.save();

    ctx.fillStyle = "rgba(0, 0, 0, 0.40)";

    ctx.fillRect(
        30,
        canvas.height - 190,
        canvas.width - 60,
        150
    );

    const currentText =
        momongaDialogues[currentDialogueIndex].slice(
            0,
            currentCharIndex
        );

    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '24px "MyGameFont", sans-serif';

    const maxWidth = canvas.width - 120;
    const lines = [];
    let line = "";

    for (const char of currentText) {

        const testLine = line + char;

        if (
            ctx.measureText(testLine).width > maxWidth &&
            line.length > 0
        ) {
            lines.push(line);
            line = char;

        } else {
            line = testLine;
        }
    }

    lines.push(line);

    const lineHeight = 34;

    const startY =
        canvas.height - 125 -
        ((lines.length - 1) * lineHeight) / 2;

    lines.forEach((text, index) => {

        ctx.fillText(
            text,
            canvas.width / 2,
            startY + index * lineHeight
        );
    });

    ctx.font = '16px "MyGameFont", sans-serif';
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";

    ctx.fillText(
        "SPACE를 눌러 한 글자씩 읽기",
        canvas.width / 2,
        canvas.height - 65
    );

    ctx.restore();
}


// 버튼 그리기
function drawButton(text, x, y, width, height) {

    ctx.save();

    ctx.fillStyle = "rgba(49, 87, 106, 0.95)";

    ctx.fillRect(
        x,
        y,
        width,
        height
    );

    ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
    ctx.lineWidth = 3;

    ctx.strokeRect(
        x,
        y,
        width,
        height
    );

    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '24px "MyGameFont", sans-serif';

    ctx.fillText(
        text,
        x + width / 2,
        y + height / 2
    );

    ctx.restore();
}


// 성공 화면 버튼 위치
function getSuccessButton() {

    const width = 260;
    const height = 65;

    return {
        x: (canvas.width - width) / 2,
        y: canvas.height - 130,
        width,
        height
    };
}


// 게임 오버 버튼 위치
function getGameOverButtons() {

    const width = 220;
    const height = 65;
    const gap = 25;

    const totalWidth = width * 2 + gap;

    const startX =
        (canvas.width - totalWidth) / 2;

    const y = canvas.height / 2 + 100;

    return {
        restart: {
            x: startX,
            y,
            width,
            height
        },

        main: {
            x: startX + width + gap,
            y,
            width,
            height
        }
    };
}


// 마우스가 버튼 안에 있는지 확인
function isInsideButton(mouseX, mouseY, button) {

    return (
        mouseX >= button.x &&
        mouseX <= button.x + button.width &&
        mouseY >= button.y &&
        mouseY <= button.y + button.height
    );
}


// 성공 엔딩 배경 그리기
function drawEndingBackground() {

    endingBackgroundWidth =
        schoolBackgroundImage.width *
        (canvas.height / schoolBackgroundImage.height);

    endingBackgroundX -= endingBackgroundSpeed;

    if (endingBackgroundX <= -endingBackgroundWidth) {

        endingBackgroundX += endingBackgroundWidth;
    }

    ctx.drawImage(
        schoolBackgroundImage,
        endingBackgroundX,
        0,
        endingBackgroundWidth,
        canvas.height
    );

    ctx.drawImage(
        schoolBackgroundImage,
        endingBackgroundX + endingBackgroundWidth,
        0,
        endingBackgroundWidth,
        canvas.height
    );
}


// 성공 엔딩 화면
function drawSuccessEnding() {

    // 배경 계속 이동
    drawEndingBackground();

    // 화면을 살짝 어둡게
    ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // 축하 문구
    ctx.save();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = 'bold 65px "MyGameFont", sans-serif';

    ctx.strokeStyle = "#31576A";
    ctx.lineWidth = 6;

    ctx.strokeText(
        "SUCCESS!",
        canvas.width / 2,
        canvas.height * 0.28
    );

    ctx.fillStyle = "white";

    ctx.fillText(
        "SUCCESS!",
        canvas.width / 2,
        canvas.height * 0.28
    );

    ctx.font = '30px "MyGameFont", sans-serif';

    ctx.fillText(
        "치이카와의 등교 성공!",
        canvas.width / 2,
        canvas.height * 0.40
    );

    ctx.font = '21px "MyGameFont", sans-serif';

    ctx.fillText(
        "오늘도 무사히 학교에 도착했다!",
        canvas.width / 2,
        canvas.height * 0.47
    );

    ctx.restore();

    // 메인 화면 버튼
    const button = getSuccessButton();

    drawButton(
        "메인 화면",
        button.x,
        button.y,
        button.width,
        button.height
    );
}


// 게임 오버 화면
function drawGameOverScreen() {

    // 기존 배경 위에 어두운 화면
    drawBackground(ctx, canvas, true);

    // 검은색 반투명 오버레이
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.save();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // GAME OVER
    ctx.font = 'bold 65px "MyGameFont", sans-serif';

    ctx.strokeStyle = "#31576A";
    ctx.lineWidth = 6;

    ctx.strokeText(
        "GAME OVER",
        canvas.width / 2,
        canvas.height / 2 - 80
    );

    ctx.fillStyle = "white";

    ctx.fillText(
        "GAME OVER",
        canvas.width / 2,
        canvas.height / 2 - 80
    );

    ctx.font = '24px "MyGameFont", sans-serif';

    ctx.fillText(
        "등교에 실패했다...",
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.restore();

    // 버튼 두 개
    const buttons = getGameOverButtons();

    drawButton(
        "재시작",
        buttons.restart.x,
        buttons.restart.y,
        buttons.restart.width,
        buttons.restart.height
    );

    drawButton(
        "메인 화면",
        buttons.main.x,
        buttons.main.y,
        buttons.main.width,
        buttons.main.height
    );
}


// 학교 엔딩 연출 초기화
function startSchoolEnding() {

    schoolHeight = Math.min(canvas.height * 0.85, 650);

    schoolWidth =
        schoolImage.width *
        (schoolHeight / schoolImage.height);

    schoolX = canvas.width;

    gameState = "endingApproach";

    setPlayerControlsEnabled(false);
}


// 학교 엔딩 연출
function updateSchoolEnding(timestamp) {

    const schoolY =
        canvas.height - schoolHeight - 100;

    schoolX -= schoolSpeed;

    ctx.drawImage(
        schoolImage,
        schoolX,
        schoolY,
        schoolWidth,
        schoolHeight
    );

    updatePlayer(
        ctx,
        timestamp,
        canvas,
        false,
        []
    );

    const targetX = 150 + 250 * 0.65;

    if (schoolX <= targetX) {

        schoolX = targetX;

        // 성공 엔딩 배경 위치 초기화
        endingBackgroundX = 0;

        gameState = "endingScreen";
    }
}


// 게임 상태 초기화
function resetGame(timestamp) {

    resetBackgroundDistance();

    resetPatterns();
    resetPlayerPatterns();
    resetMomonga();

    momongaEventStarted = false;
    momongaEventActive = false;

    currentDialogueIndex = 0;
    currentCharIndex = 0;

    schoolX = 0;
    endingBackgroundX = 0;

    // 타이머 초기화
    startTimer(timestamp);

    // 카운트다운 동안 타이머 정지
    pauseTimer(timestamp);

    // 카운트다운 시작
    countdownStartTime = timestamp;

    gameState = "countdown";

    setPlayerControlsEnabled(false);
}


// 게임 시작
function beginGame(timestamp) {

    gameState = "running";

    resumeTimer(timestamp);

    setPlayerControlsEnabled(true);
}


// 메인 화면으로 이동
function goToMain() {

    window.location.href = "https://lideulideu042.github.io/game/main.html";
}


// 버튼 클릭 처리
canvas.addEventListener("click", (event) => {

    const rect = canvas.getBoundingClientRect();

    const mouseX =
        (event.clientX - rect.left) *
        (canvas.width / rect.width);

    const mouseY =
        (event.clientY - rect.top) *
        (canvas.height / rect.height);


    // 시작 화면
    if (gameState === "start") {

        handleStartScreenClick(event, canvas);
        return;
    }


    // 성공 엔딩 메인 화면 버튼
    if (gameState === "endingScreen") {

        const button = getSuccessButton();

        if (isInsideButton(mouseX, mouseY, button)) {

            goToMain();
        }

        return;
    }


    // 게임 오버 버튼
    if (gameState === "fail") {

        const buttons = getGameOverButtons();

        // 재시작
        if (
            isInsideButton(
                mouseX,
                mouseY,
                buttons.restart
            )
        ) {

            resetGame(performance.now());
            return;
        }

        // 메인 화면
        if (
            isInsideButton(
                mouseX,
                mouseY,
                buttons.main
            )
        ) {

            goToMain();
        }
    }
});


// 시작 화면 마우스 이동 감지
canvas.addEventListener("mousemove", (event) => {

    if (gameState === "start") {

        updateStartScreenMouse(event, canvas);
    }
});


// Canvas 밖으로 마우스가 나가면 hover 해제
canvas.addEventListener("mouseleave", () => {

    updateStartScreenMouse(
        { clientX: -1000, clientY: -1000 },
        canvas
    );
});


// 키 입력
window.addEventListener("keydown", (event) => {

    // 모몽가 대화 중 SPACE
    if (
        event.code === "Space" &&
        !event.repeat &&
        gameState === "momongaTalk"
    ) {

        event.preventDefault();

        const currentText =
            momongaDialogues[currentDialogueIndex];

        if (currentCharIndex < currentText.length) {

            currentCharIndex++;

        } else if (
            currentDialogueIndex <
            momongaDialogues.length - 1
        ) {

            currentDialogueIndex++;
            currentCharIndex = 0;

        } else {

            // 모몽가 대화 종료
            gameState = "running";

            momongaEventActive = false;

            setPlayerControlsEnabled(true);
        }
    }


    // ESC 일시정지 / 재개
    if (event.code === "Escape" && !event.repeat) {

        const currentTime = performance.now();

        if (
            gameState === "running" ||
            gameState === "momongaApproach" ||
            gameState === "momongaTalk"
        ) {

            pausedFromState = gameState;
            gameState = "paused";

            pauseTimer(currentTime);
            pausePlayer(currentTime);

            setPlayerControlsEnabled(false);

        } else if (gameState === "paused") {

            gameState = pausedFromState;

            resumeTimer(currentTime);
            resumePlayer(currentTime);

            setPlayerControlsEnabled(
                gameState !== "momongaTalk"
            );
        }
    }
});


// 게임 실행
function gameLoop(timestamp) {

    // 시작 화면
    if (gameState === "start") {

        const finished = drawStartScreen(
            ctx,
            canvas,
            timestamp
        );

        if (finished) {

            resetGame(timestamp);
        }

        requestAnimationFrame(gameLoop);
        return;
    }


    // 카운트다운
    if (gameState === "countdown") {

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        drawBackground(ctx, canvas, true);

        updatePlayer(
            ctx,
            timestamp,
            canvas,
            true
        );

        drawTimer(ctx, timestamp);
        drawDistance();

        const elapsed =
            timestamp - countdownStartTime;

        if (elapsed >= 3600) {

            beginGame(timestamp);

            requestAnimationFrame(gameLoop);
            return;
        }

        drawGameCountdown(timestamp);

        requestAnimationFrame(gameLoop);
        return;
    }


    // 일시정지
    if (gameState === "paused") {

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        drawBackground(ctx, canvas, true);

        updatePlayer(
            ctx,
            timestamp,
            canvas,
            true
        );

        drawTimer(ctx, timestamp);
        drawDistance();

        drawOverlay(
            "PAUSED",
            "ESC를 눌러 계속하기"
        );

        requestAnimationFrame(gameLoop);
        return;
    }


    // 화면 초기화
    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // 학교 등장 연출
    if (gameState === "endingApproach") {

        drawBackground(ctx, canvas, false);

        updateSchoolEnding(timestamp);

        requestAnimationFrame(gameLoop);
        return;
    }


    // 성공 엔딩
    if (gameState === "endingScreen") {

        drawSuccessEnding();

        requestAnimationFrame(gameLoop);
        return;
    }


    // 게임 오버
    if (gameState === "fail") {

        drawGameOverScreen();

        requestAnimationFrame(gameLoop);
        return;
    }


    // 현재 거리 확인
    const currentDistance = getDistanceMeters();


    // 모몽가 등장 확인
    let momongaJustStarted = false;

    if (
        !momongaEventStarted &&
        currentDistance >= momongaAppearDistance &&
        gameState === "running"
    ) {

        momongaEventStarted = true;
        momongaEventActive = true;
        momongaJustStarted = true;

        gameState = "momongaApproach";

        clearSnowObstacle();

        startMomongaApproach(canvas);
    }


    // 장애물 패턴
    let patternEvents = [];

    if (
        gameState === "running" ||
        gameState === "momongaApproach"
    ) {

        if (!momongaEventActive) {

            patternEvents = updatePatterns(currentDistance);
        }

        if (momongaJustStarted) {

            patternEvents = patternEvents.filter(
                event => event.type !== "snow"
            );
        }
    }


    // 충돌 상태 확인
    const isStunned =
        isPlayerStunned(timestamp);


    // 배경 정지 여부
    const shouldFreezeBackground =
        isStunned ||
        gameState === "momongaTalk";


    // 배경 그리기
    drawBackground(
        ctx,
        canvas,
        shouldFreezeBackground
    );


    // 치이카와 및 장애물 업데이트
    if (gameState === "momongaTalk") {

        updatePlayer(
            ctx,
            timestamp,
            canvas,
            false,
            [],
            true
        );

        updateMomonga(
            ctx,
            timestamp,
            canvas,
            true
        );

        drawMomongaDialogue();

    } else {

        updatePlayer(
            ctx,
            timestamp,
            canvas,
            false,
            patternEvents
        );

        if (gameState === "momongaApproach") {

            const arrived = updateMomonga(
                ctx,
                timestamp,
                canvas,
                false
            );

            if (arrived) {

                gameState = "momongaTalk";

                currentDialogueIndex = 0;
                currentCharIndex = 0;

                setPlayerControlsEnabled(false);
            }
        }
    }


    // 타이머 및 거리 표시
    drawTimer(ctx, timestamp);
    drawDistance();


    // 성공 / 실패 판정
    const finalDistance = getDistanceMeters();

    if (finalDistance >= targetDistance) {

        pauseTimer(timestamp);

        startSchoolEnding();

    } else if (isTimeUp(timestamp)) {

        gameState = "fail";

        setPlayerControlsEnabled(false);
    }


    requestAnimationFrame(gameLoop);
}


// 게임 시작 준비
async function startGame() {

    try {

        await Promise.all([
            loadPlayerImages(),
            loadBackground(),
            loadSchoolImage(),
            loadSchoolBackground(),
            loadStartScreen()
        ]);

        setupPlayerControls();

        requestAnimationFrame(gameLoop);

    } catch (error) {

        console.error(error);
    }
}


startGame();
