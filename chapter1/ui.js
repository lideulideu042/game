// 타이머 설정
const gameDuration = 80 * 1000;

let gameStartTime = null;
let remainingTime = gameDuration;

let pauseStartTime = null;
let totalPausedTime = 0;


// 타이머 초기화 및 시작
export function startTimer(timestamp) {

    gameStartTime = timestamp;
    remainingTime = gameDuration;

    pauseStartTime = null;
    totalPausedTime = 0;
}


// 타이머 일시정지
export function pauseTimer(timestamp) {

    if (pauseStartTime === null) {
        pauseStartTime = timestamp;
    }
}


// 타이머 재개
export function resumeTimer(timestamp) {

    if (pauseStartTime !== null) {

        totalPausedTime +=
            timestamp - pauseStartTime;

        pauseStartTime = null;
    }
}


// 남은 시간 계산
function updateRemainingTime(timestamp) {

    if (gameStartTime === null) {
        return;
    }

    let currentPausedTime = 0;

    if (pauseStartTime !== null) {

        currentPausedTime =
            timestamp - pauseStartTime;
    }

    const elapsedTime =
        timestamp -
        gameStartTime -
        totalPausedTime -
        currentPausedTime;

    remainingTime = Math.max(
        0,
        gameDuration - elapsedTime
    );
}


// 제한 시간 종료 확인
export function isTimeUp(timestamp) {

    updateRemainingTime(timestamp);

    return remainingTime <= 0;
}


// 남은 시간 반환
export function getRemainingTime(timestamp) {

    updateRemainingTime(timestamp);

    return remainingTime;
}


// 타이머 그리기
export function drawTimer(ctx, timestamp) {

    updateRemainingTime(timestamp);

    const minutes =
        Math.floor(remainingTime / 60000);

    const seconds =
        Math.floor((remainingTime % 60000) / 1000);

    const milliseconds =
        Math.floor(remainingTime % 1000);

    const timeText =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0") + ":" +
        String(milliseconds).padStart(3, "0");

    ctx.fillStyle = "white";
    ctx.font = '32px "MyGameFont", sans-serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    ctx.fillText(timeText, 30, 25);
}