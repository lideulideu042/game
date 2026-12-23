// 배경 이미지
const backgroundImage = new Image();

let backgroundX = 0;
let backgroundWidth = 0;

// 배경 이동 속도
const backgroundSpeed = 9;

// 거리 설정
const pixelsPerMeter = 20;
let totalDistancePixels = 0;


// 배경 이미지 로딩
export function loadBackground() {
    return new Promise((resolve, reject) => {

        backgroundImage.onload = () => {
            resolve();
        };

        backgroundImage.onerror = () => {
            reject(
                new Error(
                    "배경 이미지 로딩 실패: " +
                    backgroundImage.src
                )
            );
        };

        backgroundImage.src = "images/background/bg.png";
    });
}


// 거리 초기화
export function resetBackgroundDistance() {

    backgroundX = 0;
    totalDistancePixels = 0;
}


// 현재 이동 거리 반환 (m)
export function getDistanceMeters() {

    return totalDistancePixels / pixelsPerMeter;
}


// 배경 그리기
export function drawBackground(ctx, canvas, isFrozen) {

    // 배경 크기 계산
    backgroundWidth =
        backgroundImage.width *
        (canvas.height / backgroundImage.height);


    // 배경이 멈춰 있지 않을 때만 이동
    if (!isFrozen) {

        backgroundX -= backgroundSpeed;

        // 실제 이동 거리 누적
        totalDistancePixels += backgroundSpeed;
    }


    // 배경이 완전히 화면 밖으로 나가면 처음 위치로
    if (backgroundX <= -backgroundWidth) {

        backgroundX += backgroundWidth;
    }


    // 배경 두 장 이어서 그리기
    ctx.drawImage(
        backgroundImage,
        backgroundX,
        0,
        backgroundWidth,
        canvas.height
    );

    ctx.drawImage(
        backgroundImage,
        backgroundX + backgroundWidth,
        0,
        backgroundWidth,
        canvas.height
    );
}