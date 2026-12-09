---
title: "영상 생성 모델 월드모델 서베이(arXiv 2603.28489): 읽을 때 틀리기 쉬운 사실"
wiki_type: topic
tags: [world-model, video-generation, survey, distillation, sparse-attention, caching, quantization, fact-check]
last_modified_at: 2026-12-09
excerpt: "He, Guo, Lin, Yu의 서베이 'Video Generation Models as World Models: Efficient Paradigms, Architectures and Algorithms'(arXiv 2603.28489)는 영상 생성 모델을 월드모델로 쓰기 위한 효율화 기법을 정리한다. 요약만 읽으면 숫자의 주인과 조건을 놓치기 쉽다. 이 "
---

<span class="wiki-type-badge">topic</span>

## Summary
He, Guo, Lin, Yu의 서베이 "Video Generation Models as World Models: Efficient Paradigms, Architectures and Algorithms"(arXiv 2603.28489)는 영상 생성 모델을 월드모델로 쓰기 위한 효율화 기법을 정리한다. 요약만 읽으면 숫자의 주인과 조건을 놓치기 쉽다. 이 페이지는 발표 자료를 만들며 논문 쪽수로 대조해 확인된 사실만 모았다. 쪽수는 v3 PDF 기준이다.

## Key Facts
- 최초 공개는 3월, v3는 7월이고 참고문헌은 250개다. 기여 네 가지는 p.2에 있다.
- World Model 정의에서 행동 입력은 선택("optionally, actions")이다(p.1). 조건 입력은 참조 영상·행동·경로 등 다양하다(p.3 §II-C).
- Distillation의 Teacher와 Student 차이는 모델 크기가 아니라 반복 횟수다. Teacher가 여러 단계에 걸쳐 하는 일을 Student가 더 큰 한 단계로 근사한다(p.4 §III-A 식 8). GPD가 비교한 Wan의 샘플링 단계는 48에서 6이다.
- 증류 연구 대부분은 고정 길이 생성 가속이 목표다. 증류만으로 장기 오류 누적을 풀기는 어렵다(p.5 §III-C).
- 제곱 증가는 Full Attention의 토큰 쌍 계산에 해당한다(p.8 §IV-C). KV Cache 증가와 확산의 반복 지연은 p.1에서 별개 문제로 나온다.
- Windowed Attention은 인접 구간으로 비교를 제한할 뿐이다. 처음 프레임을 계속 참조하는 Frame Sink는 LongLive가 더한 장치다(p.8 §IV-C.2).
- ViDiT-Q와 DVD-Quant는 PTQ(학습 후 양자화), QVGen은 QAT(학습 중 반영)다(p.11 §V-D). Caching과 Quantization을 모두 "재학습 없이"로 묶으면 틀린다.
- Caching 방법마다 판단 기준이 다르다(p.10 §V-B). TeaCache는 timestep 신호로 출력 변화를 추정하고, PAB는 Attention 종류와 단계에 따라 재사용 범위를 달리하며, PreciseCache는 저주파 차이로 생략할 단계를 찾는다.
- WorldCache는 영상 World Model 전용 캐싱으로, 서베이 p.10 §V-B에 end-to-end 최대 3.7배 가속과 rollout 품질 98% 유지로 나온다. 표 I(PreciseCache 보고값)과는 다른 연구의 수치다.

## Details

### 표와 그림이 누구의 결과인가
| 대상 | 정체 | 쪽 |
|---|---|---|
| 표 I | PreciseCache 한 연구가 A800 네 장에서 Cache 방법을 비교한 결과 | p.10 |
| 표 II | DVD-Quant, LRQ-DiT, QVGen 세 연구의 결과를 모은 표 | p.12 |
| 그림 2 | 서베이 저자들의 정성 평가("We evaluate six methods", 인용 표기 없음) | p.6 |
| 그림 5 | VMoBA 출처 지연 그래프 | p.8 |

표 II는 기반 모델별로 방법과 비트폭이 다르다. Open-Sora 1.2에는 16/16 원본 행이 없다. 세 비교를 "같은 모델·조건에서 해법만 바꾼 하나의 실험"으로 말하면 안 된다.

### 숫자를 읽는 법
- 표 I의 보고 배수 2.60배와 표시 시간(47.23초에서 18.38초)으로 직접 나눈 값 약 2.57배는 다르다. PAB·FasterCache·TeaCache도 보고 1.26·1.67·1.95배, 계산 약 1.23·1.62·1.91배다. 차이를 보고 배수로 쓸지 계산으로 쓸지 구분해서 적는다.
- 시간 61.1% 단축은 표시값으로 계산된다. VBench 종합은 78.79%에서 78.19%로 0.60%p 내렸다. "화질을 지켰다"보다 수치 그대로 적는 편이 안전하다.
- VBench Dynamic Degree 0.00은 정지 영상의 증거가 아니다. 표 II에서는 HunyuanVideo의 ViDiT-Q 4/4에서 Dynamic Degree 0.00과 Subject Consistency 97.29가 함께 나왔다. 큰 움직임이 적어도 피사체 외형 일관성은 높을 수 있다는 정도만 말할 수 있다. 같은 4/4에서 Open-Sora는 54.16이다.
- DVD-Quant의 Dynamic Degree 56.94는 원본 51.39보다 높지만, 움직임 점수가 높다고 원본 움직임을 재현했다는 뜻은 아니다. DVD-Quant 4/4에서 Scene Consistency는 42.81에서 29.94로 떨어진다.

### 그림 2: 실패 시점이 방법마다 다르다
Wan2.1-T2V-1.3B 기반 여섯 방법을 여섯 시점에서 본 10분 정성 비교다. 모든 방법이 같은 시점에 무너지지 않는다. Self Forcing은 40초에 구조 붕괴, 2분과 10분에 옷차림 변화가 보인다. Rolling Sink는 0초와 15초에 인체 왜곡이 보인다. 캡션은 Self Forcing의 5초/81프레임 한계를 서술한다.

### 그림 5: Sparse Attention 지연
256k 길이에서 Full Attention 약 3,800초, VMoBA 약 2,000초, 곧 VMoBA는 Full의 약 53%다(그래프 근사치). 같은 길이에서 SVG는 Full보다 느리다. "Sparse Attention 전체가 절반"이 아니라 VMoBA 한 방법의 값이다.

### 효율화 기법을 겹칠 때(p.11–12 §V-E)
과도한 Caching·Pruning은 움직임이 큰 구간에서 오차를 키울 수 있다. 저비트 양자화는 이미 변경된 활성값을 더 불안정하게 만들 수 있다. 기법을 함께 쓰는 일은 이후 연구 방향으로 제시될 뿐이다.

### 표 III: 분야별 활용 방식 배치 (p.12)
| 분야 | 모델 | 활용 방식 |
|---|---|---|
| 자율주행 | GAIA | 데이터 합성 |
| 자율주행 | Vista, MagicDrive-V2 | 주행 시뮬레이션 |
| 로봇 | DreamGen | 데이터 합성 |
| 로봇 | Ctrl-World | 로봇 시뮬레이션 |
| 로봇 | DreamZero | 생성형 계획 |
| 게임 | Matrix-Game | 활용 방식 세 칸을 통합해 나열 |

Matrix-Game 2.0은 약 25 FPS다(p.14 §VI-C). 그림 8은 MagicDrive-V2 [40], 그림 9는 World-Gymnast [210]에서 왔다(p.13).

### 그 밖에 맞는 것으로 확인된 값
Seaweed-APT의 한 단계 생성(p.4), DC-VideoGen의 공간 최대 64배·시간 4배(p.7), 메모리 네 종류인 시각·공간·압축·암묵(p.7–8 §IV-B), LongLive 그림 6의 원 출처 [77].

## Connections
- → [영상 World Model 효율화 체계: 3대 분류, 2가지 병목, 4가지 해법 (arXiv 2603.28489)](/wiki/topic-video-world-model-efficiency-taxonomy/) : 3대 분류, 2가지 병목, 4가지 해법의 전체 체계 요약
- → 동일 주제 작업 방식: 제작·윤문·검토 병렬 분업과 검토 수정 덧씌우기 : 이 사실들을 발표 자료에 반영한 방식
- → [한국어 AI 문체 디슬롭: 진단 맹점과 다단계 윤문 파이프라인](/wiki/concept-korean-ai-text-deslop/) : 윤문 단계 배경

## Open Questions

<p class="wiki-sources"><b>근거 자료</b> <code>043-vwm-survey-codex-fact-review-2026-12-08.md</code> · <code>042-vwm-deck-v13-orchestration-log-2026-12-08.md</code></p>
