# Groove Daily

한국어 AI·IT 팟캐스트를 탐색하고 들을 수 있는 반응형 웹 플레이어입니다. AIB상! 방송은 제작사의 원본 오디오를 스트리밍하며, 회차마다 출처를 표시합니다. 북마크와 재생 위치는 브라우저에 저장합니다.

[Groove Daily 열기](https://js97lee.github.io/Groove-Daily/) · [서비스 소개](https://js97lee.github.io/Groove-Daily/#about) · [AIB 공식 피드](https://www.aib.vote/podcast.xml)

## 개발 및 배포

별도 빌드 없이 저장소 루트를 정적 웹 서버로 실행합니다.

```sh
python3 -m http.server 8000
```

GitHub Pages는 `main` 브랜치의 루트 디렉터리를 배포합니다. 작은 화면에서 PC 레이아웃을 확인할 때는 `desktop.html`을, 데스크톱에서 모바일 레이아웃을 확인할 때는 `mobile.html`을 엽니다.

## Google 로그인

소개 화면과 플레이어의 **로그인**에서 Google 계정을 선택합니다. **내 계정**에서 연결된 계정을 확인하거나 로그아웃할 수 있습니다. 공개 방송은 비회원으로도 들을 수 있습니다.

Google Cloud의 웹 애플리케이션 클라이언트 ID는 `index.html`의 `google-signin-client_id` 메타 태그에 설정합니다. 운영 JavaScript 원본은 `https://js97lee.github.io`입니다. 로그인 창은 Google Identity Services에서 제공합니다.

정적 플레이어는 Google의 공개 키로 서명, 발급자, 대상, 만료 시간, nonce를 검증합니다. 로그인 세션은 현재 탭에서 새로고침할 때 복원되며 만료 또는 로그아웃 시 해제됩니다. 북마크와 청취 기록은 기존처럼 기기에 저장됩니다. 향후 서버 API에 계정별 데이터를 추가할 때는 해당 서버에서 ID 토큰을 별도로 검증해야 합니다.
