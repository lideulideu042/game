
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
    drawBackground
} from "./bg.js";

import {
    drawTimer,
    pauseTimer,
    resumeTimer
} from "./ui.js";

import {
    resetPatterns,
    updatePatterns
} from "./patterns.js";


const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");


// 화면 크기 설정
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();


// 게임 상태
let gameState = "ready";

let countdownStartTime = 0;
let gameStartTime = null;

let totalPausedDuration = 0;
let pauseStartTime = null;

let pausedFromState = "running";


// 게임 진행 시간
let gameProgressSeconds = 0;
let lastProgressTimestamp = 0;


// 모몽가 이벤트
let momongaEventStarted = false;


// 모몽가 대사
const momongaDialogues = [
    "어이! 왜 그렇게 허겁지겁 달리는 거냐?",
    "응? 그 모자, 꽤나 귀여워 보이잖아… 이리 내놔!",
    "급하다고? 그게 나랑 무슨 상관이지?",
    "… 뭐야? 왜 그렇게 땀을 흘리면서 쩔쩔매는 거냐? 재미없기는!",
    "흥! 됐다! 네 녀석한테 내 소중한 시간을 더 써줄 순 없지! 저리 비켜!!"
];

let currentDialogueIndex = 0;
let currentCharIndex = 0;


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

    // 현재 대사 표시
    const currentText =
        momongaDialogues[currentDialogueIndex].slice(
            0,
            currentCharIndex
        );

    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '24px "MyGameFont", sans-serif';

    // 글자 단위 줄바꿈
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

    // 안내 문구
    ctx.font = '16px "MyGameFont", sans-serif';
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";

    ctx.fillText(
        "SPACE를 눌러 한 글자씩 읽기",
        canvas.width / 2,
        canvas.height - 65
    );

    ctx.restore();
}


// 키 입력
window.addEventListener("keydown", (event) => {

    // 시작 화면에서 ENTER
    if (event.code === "Enter" && !event.repeat) {

        if (gameState === "ready") {

            event.preventDefault();

            gameState = "countdown";
            countdownStartTime = performance.now();
        }
    }


    // 모몽가 대화 중 SPACE
    if (
        event.code === "Space" &&
        !event.repeat &&
        gameState === "momongaTalk"
    ) {

        event.preventDefault();

        const currentText =
            momongaDialogues[currentDialogueIndex];

        // 한 글자씩 표시
        if (currentCharIndex < currentText.length) {

            currentCharIndex++;

        }

        // 현재 대사가 끝났으면 다음 대사
        else if (
            currentDialogueIndex <
            momongaDialogues.length - 1
        ) {

            currentDialogueIndex++;
            currentCharIndex = 0;

        }

        // 마지막 대사까지 끝났으면 게임 재개
        else {

            gameState = "running";

            lastProgressTimestamp = performance.now();

            setPlayerControlsEnabled(true);
        }
    }


    // ESC 일시정지 / 재개
    if (event.code === "Escape" && !event.repeat) {

        const currentTime = performance.now();

        // 게임 진행 중 일시정지
        if (
            gameState === "running" ||
            gameState === "momongaApproach" ||
            gameState === "momongaTalk"
        ) {

            pausedFromState = gameState;
            gameState = "paused";

            pauseStartTime = currentTime;

            pauseTimer(currentTime);
            pausePlayer(currentTime);

            setPlayerControlsEnabled(false);

            drawOverlay(
                "PAUSED",
                "Press ESC to continue"
            );
        }

        // 일시정지 해제
        else if (gameState === "paused") {

            gameState = pausedFromState;

            if (pauseStartTime !== null) {

                totalPausedDuration +=
                    currentTime - pauseStartTime;

                pauseStartTime = null;
            }

            resumeTimer(currentTime);
            resumePlayer(currentTime);

            lastProgressTimestamp = currentTime;

            setPlayerControlsEnabled(
                gameState !== "momongaTalk"
            );
        }
    }
});


// 게임 실행
function gameLoop(timestamp) {

    // 시작 대기 또는 카운트다운
    if (
        gameState === "ready" ||
        gameState === "countdown"
    ) {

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

        if (gameState === "ready") {

            drawOverlay(
                "READY?",
                "Press ENTER to start"
            );

        } else {

            const elapsed =
                timestamp - countdownStartTime;

            if (elapsed < 1000) {

                drawOverlay("3", "");

            } else if (elapsed < 2000) {

                drawOverlay("2", "");

            } else if (elapsed < 3000) {

                drawOverlay("1", "");

            } else if (elapsed < 3600) {

                drawOverlay("START!", "");

            } else {

                // 카운트다운 종료
                gameState = "running";

                gameStartTime = timestamp;
                totalPausedDuration = 0;

                gameProgressSeconds = 0;
                lastProgressTimestamp = timestamp;

                // 게임 초기화
                resetPatterns();
                resetPlayerPatterns();
                resetMomonga();

                momongaEventStarted = false;

                currentDialogueIndex = 0;
                currentCharIndex = 0;

                setPlayerControlsEnabled(true);
            }
        }

        if (gameState !== "running") {
            requestAnimationFrame(gameLoop);
            return;
        }
    }


    // 일시정지 중
    if (gameState === "paused") {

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


    // 실제 게임 진행 시간 누적
    if (
        gameState === "running" ||
        gameState === "momongaApproach"
    ) {

        const deltaTime =
            timestamp - lastProgressTimestamp;

        gameProgressSeconds += deltaTime / 1000;

        lastProgressTimestamp = timestamp;
    }


    // 모몽가 등장 확인
    let momongaJustStarted = false;

    if (
        !momongaEventStarted &&
        gameProgressSeconds >= 40 &&
        gameState === "running"
    ) {

        momongaEventStarted = true;
        momongaJustStarted = true;

        gameState = "momongaApproach";

        // 눈사람 제거
        clearSnowObstacle();

        // 모몽가 등장
        startMomongaApproach(canvas);
    }


    // 장애물 패턴
    let patternEvents = [];

    if (
        gameState === "running" ||
        gameState === "momongaApproach"
    ) {

        // 모몽가 등장 이후에는 새로운 장애물 생성 금지
        patternEvents = momongaEventStarted
            ? []
            : updatePatterns(gameProgressSeconds);

        // 모몽가 등장 프레임의 눈사람 제거
        if (momongaJustStarted) {

            patternEvents = patternEvents.filter(
                event => event.type !== "snow"
            );
        }
    }


    // 충돌 상태 확인
    const isStunned =
        isPlayerStunned(timestamp);


    // 배경 그리기
    const shouldFreezeBackground =
        isStunned ||
        gameState === "momongaTalk";

    drawBackground(
        ctx,
        canvas,
        shouldFreezeBackground
    );


    // 치이카와 및 장애물 업데이트
    if (gameState === "momongaTalk") {

        // 대화 중 정지
        updatePlayer(
            ctx,
            timestamp,
            canvas,
            false,
            [],
            true
        );

        // 모몽가 대화 애니메이션
        updateMomonga(
            ctx,
            timestamp,
            canvas,
            true
        );

        // 대화창
        drawMomongaDialogue();

    } else {

        // 일반 게임 진행
        updatePlayer(
            ctx,
            timestamp,
            canvas,
            false,
            patternEvents
        );

        // 모몽가 접근 중
        if (gameState === "momongaApproach") {

            const arrived = updateMomonga(
                ctx,
                timestamp,
                canvas,
                false
            );

            // 모몽가 도착
            if (arrived) {

                gameState = "momongaTalk";

                currentDialogueIndex = 0;
                currentCharIndex = 0;

                setPlayerControlsEnabled(false);
            }
        }
    }


    // 타이머
    drawTimer(ctx, timestamp);


    requestAnimationFrame(gameLoop);
}


// 게임 시작 준비
async function startGame() {

    try {

        await Promise.all([
            loadPlayerImages(),
            loadBackground()
        ]);

        setupPlayerControls();

        requestAnimationFrame(gameLoop);

    } catch (error) {

        console.error(error);
    }
}


startGame();
