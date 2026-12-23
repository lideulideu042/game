
// 캐릭터 이미지
const playerImages = [];
const slideImages = [];
const cryImages = [];

// 장애물 이미지
const birdImage = new Image();
const snowImage = new Image();

// 모몽가 이미지
const momongaImages = [];


// 주인공 설정
const player = {
    x: 150,
    y: 0,
    width: 250,
    height: 250,

    isJumping: false,
    isSliding: false,

    velocityY: 0,
    gravity: 0.8,
    jumpPower: -16
};


// 눈사람 장애물 설정
const snow = {
    x: 0,
    y: 0,
    width: 200,
    height: 200,
    speed: 9,
    hit: false
};


// 새 장애물 설정
const bird = {
    x: 0,
    y: 0,
    width: 400,
    height: 400,
    speed: 9 * 2,
    hit: false
};


// 장애물 활성화 상태
let snowActive = false;
let birdActive = false;


// 달리기 애니메이션
let frameIndex = 0;
let lastFrameTime = 0;
const frameDuration = 120;


// 슬라이드 애니메이션
let slideFrameIndex = 0;
let lastSlideFrameTime = 0;
const slideFrameDuration = 150;


// 울음 애니메이션
let cryFrameIndex = 0;
let lastCryFrameTime = 0;
const cryFrameDuration = 200;


// 모몽가 설정
const momonga = {
    x: 0,
    y: 0,
    width: 300,
    height: 300,
    speed: 5,
    targetX: 480
};

let momongaFrameIndex = 0;
let lastMomongaFrameTime = 0;
const momongaFrameDuration = 180;


// 충돌 효과 설정
let hitStopUntil = 0;
let slowUntil = 0;


// 일시정지 설정
let playerPauseTime = null;


// 조작 설정
let controlsEnabled = false;
let isDownPressed = false;


// 캐릭터 및 장애물 이미지 로딩
export async function loadPlayerImages() {

    const promises = [];

    function loadIntoImage(img, path, message) {

        return new Promise((resolve, reject) => {

            img.onload = resolve;

            img.onerror = () => {
                reject(new Error(message + ": " + path));
            };

            img.src = path;
        });
    }


    // 달리기 이미지 6장
    for (let i = 1; i <= 6; i++) {

        const img = new Image();
        playerImages.push(img);

        promises.push(
            loadIntoImage(
                img,
                `images/player/run${i}.png`,
                "달리기 이미지 로딩 실패"
            )
        );
    }


    // 슬라이드 이미지 2장
    for (let i = 1; i <= 2; i++) {

        const img = new Image();
        slideImages.push(img);

        promises.push(
            loadIntoImage(
                img,
                `images/player/slide${i}.png`,
                "슬라이드 이미지 로딩 실패"
            )
        );
    }


    // 울음 이미지 2장
    for (let i = 1; i <= 2; i++) {

        const img = new Image();
        cryImages.push(img);

        promises.push(
            loadIntoImage(
                img,
                `images/player/cry${i}.png`,
                "울음 이미지 로딩 실패"
            )
        );
    }


    // 새 이미지
    promises.push(
        loadIntoImage(
            birdImage,
            "images/background/bird.png",
            "새 이미지 로딩 실패"
        )
    );


    // 눈사람 이미지
    promises.push(
        loadIntoImage(
            snowImage,
            "images/background/snow.png",
            "눈사람 이미지 로딩 실패"
        )
    );


    // 모몽가 이미지 3장
    for (let i = 1; i <= 3; i++) {

        const img = new Image();
        momongaImages.push(img);

        promises.push(
            loadIntoImage(
                img,
                `images/background/mo${i}.png`,
                "모몽가 이미지 로딩 실패"
            )
        );
    }


    await Promise.all(promises);
}


// 장애물 초기화
export function resetPlayerPatterns() {

    snowActive = false;
    birdActive = false;

    snow.x = 0;
    bird.x = 0;

    snow.hit = false;
    bird.hit = false;
}


// 눈사람만 제거
export function clearSnowObstacle() {

    snowActive = false;
    snow.x = 0;
    snow.hit = false;
}


// 모몽가 초기화
export function resetMomonga() {

    momonga.x = 0;

    momongaFrameIndex = 0;
    lastMomongaFrameTime = 0;

    cryFrameIndex = 0;
    lastCryFrameTime = 0;
}


// 모몽가 등장 시작
export function startMomongaApproach(canvas) {

    momonga.x = canvas.width;

    momonga.targetX =
        player.x + player.width + 80;

    momonga.y =
        canvas.height - momonga.height - 150;

    momongaFrameIndex = 0;
    lastMomongaFrameTime = 0;
}


// 모몽가 이동 및 그리기
export function updateMomonga(
    ctx,
    timestamp,
    canvas,
    talking = false
) {

    momonga.y =
        canvas.height - momonga.height - 150;


    if (!talking) {

        // 모몽가는 첫 번째 이미지로 고정
        momonga.x -= momonga.speed;

        ctx.drawImage(
            momongaImages[0],
            momonga.x,
            momonga.y,
            momonga.width,
            momonga.height
        );

        // 목표 위치에 도착했는지 확인
        return momonga.x <= momonga.targetX;
    }


    // 대화 중 모몽가 애니메이션
    if (
        timestamp - lastMomongaFrameTime >=
        momongaFrameDuration
    ) {

        momongaFrameIndex =
            (momongaFrameIndex + 1) % 3;

        lastMomongaFrameTime = timestamp;
    }


    ctx.drawImage(
        momongaImages[momongaFrameIndex],
        momonga.x,
        momonga.y,
        momonga.width,
        momonga.height
    );

    return false;
}


// 키보드 조작
export function setupPlayerControls() {

    window.addEventListener("keydown", (event) => {

        // 점프
        if (event.code === "ArrowUp") {

            event.preventDefault();

            if (
                controlsEnabled &&
                !player.isJumping &&
                !player.isSliding &&
                performance.now() >= hitStopUntil
            ) {

                player.isJumping = true;
                player.velocityY = player.jumpPower;
            }
        }


        // 슬라이드
        if (event.code === "ArrowDown") {

            event.preventDefault();

            if (
                controlsEnabled &&
                !player.isJumping &&
                performance.now() >= hitStopUntil
            ) {

                isDownPressed = true;
                player.isSliding = true;
            }
        }
    });


    window.addEventListener("keyup", (event) => {

        if (event.code === "ArrowDown") {

            isDownPressed = false;
            player.isSliding = false;
        }
    });
}


// 점프 및 슬라이드 조작 활성화
export function setPlayerControlsEnabled(enabled) {

    controlsEnabled = enabled;

    if (!enabled) {

        isDownPressed = false;
        player.isSliding = false;
    }
}


// 장애물 생성
function spawnObstacle(pattern, canvas) {

    if (pattern.type === "snow") {

        snow.x = canvas.width;
        snow.hit = false;
        snowActive = true;
    }

    if (pattern.type === "bird") {

        bird.x = canvas.width;
        bird.hit = false;
        birdActive = true;
    }
}


// 장애물 그리기
function drawObstacles(ctx) {

    if (snowActive) {

        ctx.drawImage(
            snowImage,
            snow.x,
            snow.y,
            snow.width,
            snow.height
        );
    }

    if (birdActive) {

        ctx.drawImage(
            birdImage,
            bird.x,
            bird.y,
            bird.width,
            bird.height
        );
    }
}


// 캐릭터와 장애물 업데이트 및 그리기
export function updatePlayer(
    ctx,
    timestamp,
    canvas,
    freeze = false,
    patternEvents = [],
    dialogueMode = false
) {

    const groundY =
        canvas.height - player.height - 150;

    snow.y =
        canvas.height - snow.height - 150;

    bird.y =
        groundY - 300;


    // 시작 대기 및 카운트다운
    if (freeze) {

        player.y = groundY;
        player.isSliding = false;

        ctx.drawImage(
            playerImages[frameIndex],
            player.x,
            player.y,
            player.width,
            player.height
        );

        return false;
    }


    // 대화 중: 장애물과 치이카와 정지
    if (dialogueMode) {

        player.y = groundY;

        // 울음 애니메이션
        if (
            timestamp - lastCryFrameTime >=
            cryFrameDuration
        ) {

            cryFrameIndex =
                (cryFrameIndex + 1) % 2;

            lastCryFrameTime = timestamp;
        }

        drawObstacles(ctx);

        ctx.drawImage(
            cryImages[cryFrameIndex],
            player.x,
            player.y,
            player.width,
            player.height
        );

        return false;
    }


    // 패턴에 따라 장애물 생성
    for (const pattern of patternEvents) {

        spawnObstacle(pattern, canvas);
    }


    // 충돌로 멈춰 있는지 확인
    const isStunned =
        timestamp < hitStopUntil;

    if (isStunned) {

        player.isSliding = false;
        isDownPressed = false;
    }


    // 점프 계산
    if (!isStunned && !player.isSliding) {

        if (player.isJumping) {

            player.y += player.velocityY;
            player.velocityY += player.gravity;

            if (player.y >= groundY) {

                player.y = groundY;
                player.isJumping = false;
                player.velocityY = 0;
            }

        } else {

            player.y = groundY;
        }
    }


    // 장애물 이동
    if (!isStunned) {

        if (snowActive) {
            snow.x -= snow.speed;
        }

        if (birdActive) {
            bird.x -= bird.speed;
        }
    }


    // 화면 밖 장애물 제거
    if (snowActive && snow.x + snow.width < 0) {
        snowActive = false;
    }

    if (birdActive && bird.x + bird.width < 0) {
        birdActive = false;
    }


    // 플레이어 충돌 판정 범위
    const hitbox = {
        x: player.x + 60,
        y: player.y + 50,
        width: player.width - 100,
        height: player.height - 120
    };


    // 눈사람 충돌 판정
    if (snowActive && !snow.hit && !isStunned) {

        // 눈사람 좌우만 40px씩 줄인 히트박스
        const snowHitbox = {
            x: snow.x + 80,
            y: snow.y,
            width: snow.width - 120,
            height: snow.height
        };

        const snowHit =
            hitbox.x < snowHitbox.x + snowHitbox.width &&
            hitbox.x + hitbox.width > snowHitbox.x &&
            hitbox.y < snowHitbox.y + snowHitbox.height &&
            hitbox.y + hitbox.height > snowHitbox.y;

        if (snowHit && !player.isJumping) {

            snow.hit = true;

            hitStopUntil = timestamp + 1000;
            slowUntil = timestamp + 3000;
        }
    }


    // 새 충돌 판정
    if (birdActive && !bird.hit && !isStunned) {

        const birdHitbox = {
            x: bird.x + 60,
            y: bird.y + bird.height * 0.6,
            width: bird.width - 120,
            height: bird.height - 120
        };

        const birdHit =
            hitbox.x < birdHitbox.x + birdHitbox.width &&
            hitbox.x + hitbox.width > birdHitbox.x &&
            hitbox.y < birdHitbox.y + birdHitbox.height &&
            hitbox.y + hitbox.height > birdHitbox.y;

        if (birdHit && !isDownPressed) {

            bird.hit = true;

            hitStopUntil = timestamp + 2000;
            slowUntil = timestamp + 3000;
        }
    }


    // 애니메이션 속도
    const currentFrameDuration =
        timestamp < slowUntil ? 260 : frameDuration;


    // 슬라이드 애니메이션
    if (player.isSliding && !isStunned) {

        if (
            timestamp - lastSlideFrameTime >=
            slideFrameDuration
        ) {

            slideFrameIndex =
                (slideFrameIndex + 1) % 2;

            lastSlideFrameTime = timestamp;
        }

    } else if (
        !isStunned &&
        timestamp - lastFrameTime >= currentFrameDuration
    ) {

        frameIndex = (frameIndex + 1) % 6;
        lastFrameTime = timestamp;
    }


    // 장애물 그리기
    drawObstacles(ctx);


    // 현재 상태에 맞는 캐릭터 이미지
    const currentImage = player.isSliding
        ? slideImages[slideFrameIndex]
        : playerImages[frameIndex];

    ctx.drawImage(
        currentImage,
        player.x,
        player.y,
        player.width,
        player.height
    );

    return isStunned;
}


// 충돌 정지 상태 확인
export function isPlayerStunned(timestamp) {
    return timestamp < hitStopUntil;
}


// 일시정지 시작
export function pausePlayer(timestamp) {
    playerPauseTime = timestamp;
}


// 일시정지 종료
export function resumePlayer(timestamp) {

    if (playerPauseTime !== null) {

        const pausedDuration =
            timestamp - playerPauseTime;

        hitStopUntil += pausedDuration;
        slowUntil += pausedDuration;

        lastFrameTime += pausedDuration;
        lastSlideFrameTime += pausedDuration;
        lastCryFrameTime += pausedDuration;
        lastMomongaFrameTime += pausedDuration;

        playerPauseTime = null;
    }
}
