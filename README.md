# Groove Daily

한국어 AI·IT 팟캐스트를 탐색하고 들을 수 있는 반응형 웹 플레이어입니다. AIB상! 방송은 제작사의 원본 오디오를 스트리밍하며, 회차마다 출처를 표시합니다. 북마크와 재생 위치는 브라우저에 저장합니다.

[Groove Daily 열기](https://js97lee.github.io/Groove-Daily/) · [서비스 소개](https://js97lee.github.io/Groove-Daily/#about) · [AIB 공식 피드](https://www.aib.vote/podcast.xml)

## 개발 및 배포

별도 빌드 없이 저장소 루트를 정적 웹 서버로 실행합니다.

```sh
python3 -m http.server 8000
```

GitHub Pages는 `main` 브랜치의 루트 디렉터리를 배포합니다. 작은 화면에서 PC 레이아웃을 확인할 때는 `desktop.html`을, 데스크톱에서 모바일 레이아웃을 확인할 때는 `mobile.html`을 엽니다.
