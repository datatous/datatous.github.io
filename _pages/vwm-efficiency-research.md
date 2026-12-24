---
title: "영상 효율화 분야 연구"
subtitle: "Video Generation Models as World Models 서베이 발표 정리 (arXiv:2603.28489v3)"
permalink: /etc/vwm-efficiency-research/
description: "영상 생성 AI를 조작에 반응하는 World Model로 쓰기 위한 효율화 기법 서베이 발표 정리. 슬라이드 17장과 대본, PDF."
layout: hub_read
author_profile: false
toc: true
toc_sticky: true
work_tools: [Python, python-pptx, LibreOffice, Claude Code, Antigravity, Codex]
---

> **3줄 요약**
> - 영상 생성 AI를 조작에 반응하는 실시간 World Model로 바꾸려면 긴 영상에서 제곱으로 뛰는 계산량과 메모리 병목부터 풀어야 한다.
> - 홍콩대 서베이(arXiv:2603.28489v3)는 관련 연구 250편을 만드는 방식, 모델 구조, 실행 방법 세 기준으로 묶고 Distillation·Sparse Attention·Caching·Quantization·Self Forcing·Memory 해법을 비교한다.
> - Caching으로 생성 시간을 61.1% 줄이고 4비트 압축으로도 화질을 지키는 사례가 나왔지만 10분 장기 생성에서는 여섯 가지 방법 모두 구조가 무너져 장기 일관성이 핵심 숙제로 남았다.

**이런 분께 권해요** 🙋

- 영상 생성 AI와 World Model의 차이가 한눈에 안 잡혔던 분
- Diffusion·DiT 기반 영상 모델이 왜 느리고 무거운지 구조를 알고 싶은 분
- 발표 슬라이드 PDF(17장)와 구술 대본 전체를 한곳에서 보고 싶은 분

> "영상을 예쁘게 만드는 것과 내가 누른 조작에 바로 반응하는 세계를 만드는 건 전혀 다른 문제구나."

성균관대 빅데이터학과 수업 발표를 준비하며 홍콩대 서베이 논문 *Video Generation Models as World Models: Efficient Paradigms, Architectures and Algorithms*(He 외, 2026)를 끝까지 읽었다. 처음엔 요약만 보고 장표를 짰다. 22쪽 PDF 원문과 대조하다 보니 수치의 주인과 해석이 어긋난 곳이 15군데나 나왔다. 그 과정을 거쳐 배경, 구조, 해법, 결과 네 장으로 다듬은 최종 발표 자료(17쪽 PDF)와 발표 대본을 여기에 모았다.

## 왜 영상 AI에 효율화가 필요한가? 🎬

일반 영상 생성 AI와 World Model은 겉보기엔 비슷해도 움직이는 방식이 다르다. Sora나 Wan 같은 일반 모델은 문장을 한 번 넣으면 정해진 클립 한 편을 만들고 끝난다. 반면 World Model은 지금 장면과 행동을 함께 받는다. 조작이나 카메라 방향에 맞춰 다음 장면을 예측하고 방금 만든 장면을 다시 입력으로 넣어 이어 간다. 이 과정이 Rollout이다.

실제 시뮬레이터로 쓰려면 조건이 까다롭다. 몇 분이 지나도 사물이 유지되는 장기 일관성, 중력·충돌이 맞는 물리 정확성, 선명한 화면으로 바로 반응하는 상호작용을 함께 맞춰야 한다. 영상이 길어지고 선명해지면 계산 부담이 뛴다. 모든 조각을 서로 비교하는 연산은 조각 수의 제곱으로 늘어난다. 노이즈를 수십 번 걷어 내느라 반응이 늦어지고 지난 조각 정보(KV Cache)가 쌓여 GPU 메모리도 넘친다.

## 논문은 이 문제를 어떻게 나누고 풀었나? 🧩

논문은 흩어져 있던 효율화 연구 250편을 고치는 위치에 따라 세 기준으로 정리했다.

- **만드는 방식(Efficient Modeling)**: 생성 과정을 줄인다. 여러 번 다듬는 원래 모델(Teacher)을 증류한 모델(Student)이 더 큰 단계로 따라 하는 Distillation이 대표적이다. GPD는 Wan의 반복을 48번에서 6번(8분의 1)으로 줄이고도 화질을 지켰다.
- **모델 구조(Efficient Architecture)**: 모델 안쪽을 가볍게 바꾼다. 패턴(SVG), 블록(MoBA·VMoBA), 가까운 구간(Window)만 보는 Sparse Attention이 여기에 속한다. 256k 길이에서 VMoBA는 전체 비교 시간의 약 53%까지 지연을 낮췄다.
- **실행 방법(Efficient Inference)**: 학습된 모델을 빠르게 돌린다. 앞 단계 중간값을 저장했다가 변화가 작을 때 꺼내 쓰는 Caching(TeaCache·PAB·PreciseCache)과 16비트를 4비트로 줄이는 Quantization(PTQ·QAT)이 중심이다.
- **긴 영상 유지(Self Forcing과 Memory)**: Self Forcing은 훈련 때부터 자기 출력 장면을 넣어 실전 오차 누적에 버틴다. LongLive는 첫 장면(Frame Sink)을 남기고 최근 구간(Short Window)만 비교해 메모리를 아낀다.

## 숫자와 실험 결과는 어떻게 나왔을까? 📊

세 가지 검증 결과를 원문 표·그림으로 다시 확인하니 속도 개선과 함께 꼭 살펴야 할 경계가 보였다.

| 실험 항목 | 출처 · 조건 | 확인된 결과 | 읽을 때 주의할 점 |
|---|---|---|---|
| **Caching 속도 비교** | 표 1 (PreciseCache, Open-Sora 1.2 · A800 4장) | 47.23초 → 18.38초 (61.1% 단축, VBench 78.79% → 78.19%) | 완성 클립 총시간이지 실시간 키 반응 지연이 아님 |
| **4비트 압축 화질** | 표 2 (HunyuanVideo W4A4) | DVD-Quant는 화질 61.82 · 움직임 56.94 유지(장면 일관성 29.94 하락), ViDiT-Q는 움직임 0.00 | ViDiT-Q는 움직임 0.00에서 피사체 일관성 97.29를 기록해 단일 지표 착시 주의 |
| **10분 장기 생성** | 그림 2 (Wan2.1 1.3B 정성 비교) | 6가지 방법 모두 10분 이내 서로 다른 시점에 구조 오류 | 버스 왜곡, 시계탑 소실, 인물 중복 등 3D 구조 유지가 미해결 과제로 남음 |

반복 횟수와 생성 시간을 줄여 속도를 높이는 기술은 많이 올라왔다. <mark>하지만 여러 기법을 겹쳐 쓸 때의 안정성, 몇 분을 넘겨도 공간과 물리가 무너지지 않는 장기 일관성, 이를 재는 평가 지표는 아직 숙제로 남았다.</mark>

## 발표 준비에서 배운 점 ✍️

이번 자료를 만들면서 2차 요약만 믿으면 안 된다는 걸 실감했다. 표 1은 PreciseCache 한 연구의 보고값이고 표 2는 서로 다른 세 연구를 모은 표다. 처음엔 전부 같은 조건의 통합 실험처럼 엮었다가 원문을 대조하며 고쳤다. Teacher와 Student 차이도 모델 크기가 아니라 반복 횟수 차이였다. 움직임 0.00도 영상이 완전히 정지했다고 단정할 수 없는 지표였다.

발표 대본도 처음엔 글자 수를 줄이다 보니 요약만 나열하는 밋밋한 글이 됐다. 마지막 손질에서는 이해용 배경 메모를 슬라이드 노트 아래로 내렸다. <mark>위쪽에는 화면 시선 순서(제목 → 좌 → 우 → 하단)와 앞뒤 장을 잇는 구술 흐름만 남기니 발표 호흡이 훨씬 자연스러워졌다.</mark>

## 발표 자료 PDF와 슬라이드 📎

발표에 쓴 최종 슬라이드 17장 PDF와 장별 화면을 아래에서 바로 확인할 수 있다.

<div class="etc-actions" markdown="0">
  <a class="etc-btn etc-btn--primary" href="{{ '/assets/files/vwm-efficiency-research/vwm-survey-slides.pdf' | relative_url }}" target="_blank" rel="noopener">발표 PDF 새 탭에서 열기 (17쪽)</a>
  <a class="etc-btn" href="{{ '/assets/files/vwm-efficiency-research/vwm-survey-slides.pdf' | relative_url }}" download="2026-12-09-vwm-presentation-final.pdf">PDF 내려받기</a>
</div>

<iframe class="etc-pdf-frame" src="{{ '/assets/files/vwm-efficiency-research/vwm-survey-slides.pdf' | relative_url }}" title="영상 생성 AI를 World Model로 만드는 효율화 기법 발표 슬라이드 PDF" loading="lazy"></iframe>

<details class="hub-details" markdown="0">
  <summary>슬라이드 17장 이미지로 모두 보기</summary>
  <div class="etc-slide-grid">
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-01.jpg' | relative_url }}" alt="01쪽 영상 생성 AI를 World Model로 만드는 효율화 기법" loading="lazy"><figcaption>01쪽 · 영상 생성 AI를 World Model로 만드는 효율화 기법</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-02.jpg' | relative_url }}" alt="02쪽 발표 순서" loading="lazy"><figcaption>02쪽 · 발표 순서</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-03.jpg' | relative_url }}" alt="03쪽 World Model의 개념" loading="lazy"><figcaption>03쪽 · World Model의 개념</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-04.jpg' | relative_url }}" alt="04쪽 효율화가 필요한 이유" loading="lazy"><figcaption>04쪽 · 효율화가 필요한 이유</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-05.jpg' | relative_url }}" alt="05쪽 논문이 하고자 하는 바" loading="lazy"><figcaption>05쪽 · 논문이 하고자 하는 바</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-06.jpg' | relative_url }}" alt="06쪽 영상 생성 구조 4단계" loading="lazy"><figcaption>06쪽 · 영상 생성 구조 4단계</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-07.jpg' | relative_url }}" alt="07쪽 영상 생성의 2가지 병목" loading="lazy"><figcaption>07쪽 · 영상 생성의 2가지 병목</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-08.jpg' | relative_url }}" alt="08쪽 해법 1. Distillation" loading="lazy"><figcaption>08쪽 · 해법 1. Distillation</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-09.jpg' | relative_url }}" alt="09쪽 해법 2. Sparse Attention" loading="lazy"><figcaption>09쪽 · 해법 2. Sparse Attention</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-10.jpg' | relative_url }}" alt="10쪽 해법 3. Caching과 Quantization" loading="lazy"><figcaption>10쪽 · 해법 3. Caching과 Quantization</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-11.jpg' | relative_url }}" alt="11쪽 해법 4. Self Forcing과 Memory" loading="lazy"><figcaption>11쪽 · 해법 4. Self Forcing과 Memory</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-12.jpg' | relative_url }}" alt="12쪽 검증 실험 설계" loading="lazy"><figcaption>12쪽 · 검증 실험 설계</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-13.jpg' | relative_url }}" alt="13쪽 결과 1. Caching 속도 비교" loading="lazy"><figcaption>13쪽 · 결과 1. Caching 속도 비교</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-14.jpg' | relative_url }}" alt="14쪽 결과 2. 4비트 압축 [3카드 요약 버전]" loading="lazy"><figcaption>14쪽 · 결과 2. 4비트 압축 [3카드 요약 버전]</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-15.jpg' | relative_url }}" alt="15쪽 결과 3. 10분 장기 생성" loading="lazy"><figcaption>15쪽 · 결과 3. 10분 장기 생성</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-16.jpg' | relative_url }}" alt="16쪽 결과 종합과 한계점" loading="lazy"><figcaption>16쪽 · 결과 종합과 한계점</figcaption></figure>
    <figure class="etc-slide-card"><img src="{{ '/assets/images/etc/vwm-efficiency-research/slide-17.jpg' | relative_url }}" alt="17쪽 논문의 기여 및 활용 분야" loading="lazy"><figcaption>17쪽 · 논문의 기여 및 활용 분야</figcaption></figure>
  </div>
</details>

## 발표 대본 전문 (17장) 🎙️

<details class="hub-details" markdown="0">
  <summary>17장 전체 발표 대본 펼쳐 보기</summary>
  <h3>01쪽 · 영상 생성 AI를 World Model로 만드는 효율화 기법</h3>
  <p>안녕하세요, 빅데이터학과 오현근입니다.<br>오늘 발표할 논문은 홍콩대 서베이 논문으로, 영상 생성 AI를 조작에 반응하는 World Model로 만들기 위한 효율화 기법을 정리한 연구입니다.</p>
  <h3>02쪽 · 발표 순서</h3>
  <p>발표는 네 장으로 진행합니다.<br>1장 배경에서는 World Model의 개념과 효율화의 필요성, 논문의 분류 기준을 봅니다.<br>2장 구조에서는 영상 생성 4단계와 속도를 늦추는 병목 두 가지를 찾습니다.<br>3장 해법에서는 병목에 대응하는 네 가지 기법과 검증 실험을 보고 4장 결과에서는 실험 수치와 한계, 논문의 기여까지 정리하겠습니다.</p>
  <h3>03쪽 · World Model의 개념</h3>
  <p>1장 배경, 먼저 World Model의 개념부터 보겠습니다.<br>왼쪽 일반 영상 생성 AI는 문장을 한 번 넣으면 정해진 클립 한 편을 만들고 끝납니다. 보기 좋은 영상을 뽑는 데 초점이 있죠.<br>반면 오른쪽 World Model은 지금 장면과 조작이나 카메라 방향 같은 행동을 받아 다음 장면을 예측하고 그 장면을 다시 입력으로 넣어 이어 갑니다. 이렇게 예측을 꼬리물며 이어 가는 과정이 Rollout입니다.<br>아래처럼 자율주행, 로봇, 게임에서는 이미 가상 시뮬레이터로 쓰이고 있습니다.</p>
  <h3>04쪽 · 효율화가 필요한 이유</h3>
  <p>이렇게 시뮬레이터로 쓰려니 문제가 생깁니다. 영상이 길어질수록 비용이 급격히 커지기 때문입니다.<br>왼쪽처럼 World Model은 장기 일관성, 물리 정확성, 고해상도 상호작용 세 조건을 맞춰야 합니다.<br>하지만 길고 선명해질수록 오른쪽처럼 부담이 뜁니다. 조각끼리 모두 비교하면 조각이 두 배일 때 비교는 네 배가 됩니다. 여기에 노이즈를 여러 번 걷어 내느라 반응이 늦어지고 지난 조각 정보가 쌓여 메모리가 넘치며 비슷한 계산도 반복합니다.<br>결국 아래처럼 계산량과 메모리 부담을 줄여야 실시간 시뮬레이터로 쓸 수 있습니다.</p>
  <h3>05쪽 · 논문이 하고자 하는 바</h3>
  <p>그래서 이 논문은 흩어진 효율화 연구들을 세 기준으로 처음 체계적으로 정리했습니다.<br>왼쪽 그림 1과 아래 세 카드를 보면 고치는 위치에 따라 기준이 나뉩니다. 만드는 방식은 생성 반복을 줄이거나 한 장면씩 이어 만들고 모델 구조는 압축기와 기억 장치, 비교 범위를 가볍게 바꿉니다. 실행 방법은 학습된 모델을 재사용과 경량화로 빠르게 돌립니다.<br>여기에 자율주행, 로봇, 게임 응용까지 연결했습니다.</p>
  <h3>06쪽 · 영상 생성 구조 4단계</h3>
  <p>해법으로 들어가기 전에 2장에서는 DiT 기반 영상 생성 구조를 보겠습니다. 화면을 그대로 다루면 무거워서 네 단계를 거칩니다.<br>1단계에서 화면을 작게 압축하고 2단계에서는 이를 작은 시공간 조각으로 자릅니다.<br>핵심은 3단계입니다. 노이즈에서 시작해 조각끼리 비교하며 여러 번 다듬고 문장이나 행동 조건도 여기서 들어갑니다. 마지막 4단계에서 다시 픽셀 화면으로 복원합니다.</p>
  <h3>07쪽 · 영상 생성의 2가지 병목</h3>
  <p>방금 보신 과정 가운데 속도를 막는 병목은 두 곳입니다.<br>왼쪽 병목 1은 3단계의 반복 다듬기입니다. 노이즈를 수십 번 걷어 내야 해서 반복한 만큼 대기 시간이 늘어납니다. GPD 실험 속 Wan 설정이 48번입니다.<br>오른쪽 병목 2는 조각 쌍 비교와 기억입니다. 조각 수의 제곱으로 비교 계산이 늘고 길게 이어 갈수록 지난 비교값인 KV Cache가 쌓여 메모리가 넘칩니다.<br>아래처럼 3장의 해법 네 가지가 이 두 병목에 대응합니다.</p>
  <h3>08쪽 · 해법 1. Distillation</h3>
  <p>이제 3장 첫 번째 해법, 반복 횟수를 줄이는 Distillation입니다.<br>왼쪽 그림처럼 여러 번 다듬는 원래 모델 Teacher의 결과를 증류한 Student가 더 큰 단계로 따라 하게 학습시킵니다. Teacher 여덟 번 분량을 한 번에 맡는 셈이죠.<br>오른쪽 사례 GPD는 Wan의 반복을 48번에서 6번, 8분의 1로 줄이고도 화질을 유지했습니다.<br>아래에는 한 번에 완성본을 맞히는 Consistency 증류와 판별 모델과 겨루는 Adversarial 증류도 소개됩니다.</p>
  <h3>09쪽 · 해법 2. Sparse Attention</h3>
  <p>반복을 줄였다면 두 번째 해법은 조각 비교 계산을 줄이는 Sparse Attention입니다.<br>왼쪽 위 격자처럼 전체 비교는 36쌍을 모두 계산하지만 선택 비교는 색칠한 20쌍만 계산합니다. 아래처럼 패턴을 찾는 SVG, 블록으로 묶는 MoBA와 VMoBA, 가까운 구간만 보는 Window 방식으로 계산할 쌍을 고릅니다.<br>오른쪽 그림 5에서 길이가 길수록 지연이 급격히 오르는데 256k 길이에서 VMoBA는 전체 비교 시간의 거의 절반입니다.</p>
  <h3>10쪽 · 해법 3. Caching과 Quantization</h3>
  <p>앞선 두 해법이 학습이나 비교 구조를 바꿨다면 세 번째는 실행 단계의 계산을 덜어 내는 Caching과 Quantization입니다.<br>왼쪽 Caching은 앞 단계 중간값을 저장해 두고 변화가 작을 때 꺼내 씁니다. 변화가 클 때만 다시 계산해 갱신하고요. 아래 TeaCache, PAB, PreciseCache는 재사용 시점을 고르는 기준이 다릅니다.<br>오른쪽 Quantization은 16비트 숫자를 4비트까지 줄여 메모리와 연산을 아끼며 PTQ와 QAT로 나뉩니다.</p>
  <h3>11쪽 · 해법 4. Self Forcing과 Memory</h3>
  <p>여기까지가 생성 속도를 높이는 방법이라면 네 번째는 긴 영상에서 오차가 쌓이고 메모리가 부족해지는 문제를 푸는 Self Forcing과 Memory입니다.<br>왼쪽 기존 훈련은 늘 정답 장면을 줘서 실전에서 작은 오차에도 흔들립니다. Self Forcing은 훈련 때부터 자기가 만든 장면을 다시 넣어 버티는 힘을 기릅니다.<br>오른쪽 그림 6 LongLive는 처음 장면 Frame Sink를 남기고 최근 구간만 비교해 메모리를 아낍니다.</p>
  <h3>12쪽 · 검증 실험 설계</h3>
  <p>네 가지 해법을 살펴봤으니 이제 이 기법들이 실제로 통하는지 확인한 세 가지 검증 실험을 보겠습니다.<br>왼쪽 실험 1은 Caching으로 속도가 얼마나 빨라지는지 생성 시간과 VBench 종합 점수를 비교합니다.<br>가운데 실험 2는 4비트로 줄여도 화질이 괜찮은지 16비트 원본과 VBench 세부 점수 8개로 비교하고요.<br>오른쪽 실험 3은 10분 동안 무너지지 않고 버티는지 6가지 방법으로 10분 영상을 만들어 여섯 시점을 눈으로 비교합니다.</p>
  <h3>13쪽 · 결과 1. Caching 속도 비교</h3>
  <p>4장 첫 번째 결과, 실험 1의 Caching 속도 비교입니다.<br>왼쪽 표 1을 보면 Open-Sora 1.2에서 47.23초 걸리던 생성 시간이 PreciseCache-Flash로 18.38초까지 줄어 61.1% 단축됐습니다. 그러면서도 VBench 종합 점수는 78.79%에서 78.19%로 0.6%p 차이입니다.<br>오른쪽 HunyuanVideo에서도 73.64초가 37.76초로 줄며 같은 흐름을 보였습니다.<br>다만 아래처럼 이 값은 클립 한 편 총시간이라 실시간 반응 속도와는 다릅니다.</p>
  <h3>14쪽 · 결과 2. 4비트 압축 [3카드 요약 버전]</h3>
  <p>다음은 실험 2, 4비트 압축 결과입니다.<br>세로선이 왼쪽 16비트 원본 기준값입니다. 가운데 ViDiT-Q는 화질과 장면 일관성이 크게 떨어지고 움직임 점수는 0.00이 됐습니다.<br>반면 오른쪽 DVD-Quant는 화질과 움직임을 원본 수준으로 지켰지만 장면 일관성은 29.94로 낮아졌습니다.<br>여기에 아래 착시 주의처럼 ViDiT-Q는 움직임이 0점인데도 피사체 일관성은 97.29로 원본보다 높습니다. 움직임이 적으면 외형도 덜 바뀌므로 여러 항목을 함께 읽어야 합니다.</p>
  <h3>15쪽 · 결과 3. 10분 장기 생성</h3>
  <p>마지막 실험 3은 10분 장기 생성입니다. 짧은 클립 속도는 높였지만 10분 동안 같은 세계를 유지하는 일은 달랐습니다.<br>왼쪽 그림 2는 0초부터 10분까지 같은 장면을 만든 결과입니다. 빨간 상자가 실패 지점인데 여섯 방법 모두 10분 안에 어딘가에서 구조가 어긋났습니다.<br>오른쪽 목록처럼 방법마다 시점이 다르고 버스가 뒤틀리거나 시계탑이 사라지고 인물이 겹칩니다. 몇 분 넘게 3D 구조를 지키는 일은 아직 큰 과제입니다.</p>
  <h3>16쪽 · 결과 종합과 한계점</h3>
  <p>지금까지 본 결과를 세 칸으로 종합했습니다.<br>왼쪽 확인된 효과를 보면 반복을 8분의 1로, 생성 시간을 61% 줄일 만큼 속도는 빨라졌습니다.<br>하지만 가운데 한계처럼 증류는 고정 길이 가속 중심이고 희소 비교는 실제 시간이 덜 줄 수 있습니다. 재사용과 압축도 과하면 오차가 커지고 10분 영상에선 모두 오류가 났습니다.<br>오른쪽 시사점처럼 앞으로는 속도와 화질에 움직임과 장기 일관성까지 함께 평가해야 합니다.</p>
  <h3>17쪽 · 논문의 기여 및 활용 분야</h3>
  <p>마지막으로 논문의 기여와 활용 분야입니다.<br>왼쪽 네 가지처럼 이 논문은 효율화 기법과 영상 World Model을 처음 체계적으로 묶어 세 기준으로 분류하고 응용과 향후 과제까지 제시했습니다.<br>오른쪽을 보면 효율화된 World Model은 자율주행의 위험 상황 데이터 합성, 로봇 동작 시뮬레이션, 실시간 게임 환경으로 이어집니다. 효율화는 이런 실시간 응용을 여는 전제 조건입니다. 발표를 마치겠습니다. 감사합니다.</p>
</details>

## 함께 보는 위키 · 목록 🔗

- [영상 World Model 효율화 체계: 3대 분류, 2가지 병목, 4가지 해법 (위키)]({{ '/wiki/topic-video-world-model-efficiency-taxonomy/' | relative_url }})
- [영상 생성 모델 월드모델 서베이(arXiv 2603.28489): 읽을 때 틀리기 쉬운 사실 (위키)]({{ '/wiki/topic-video-world-model-survey-reading-pitfalls/' | relative_url }})
- [기타 콘텐츠 목록으로 돌아가기]({{ '/etc/' | relative_url }})
