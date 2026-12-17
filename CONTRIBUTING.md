# アカネの配信スタジオに参加する

どなたでもこのリポジトリをフォークし、配信スタジオのコードを修正して、プルリクエスト（PR）を送れます。まばたきや口の動きの調整、OBS との連携、翻訳、ドキュメントの改善も歓迎します。

1. [Fork](https://github.com/smilejsu82/akane-vtuber/fork) で自分のコピーを作り、変更ごとにブランチを作成します。
2. 下記のコマンドで動作を確認します。画面の変更は Chrome で無音デモと OBS 用の透過表示を確認すると分かりやすくなります。
3. [Pull requests](https://github.com/smilejsu82/akane-vtuber/pulls) から `smilejsu82/akane-vtuber` の `main` 宛てに PR を作成します。変更の理由、確認した環境と結果を書いてください。メンテナーが内容を確認します。

# 아카네 방송실에 기여하기

누구나 이 저장소를 포크해 방송실 코드를 수정하고 풀 리퀘스트(PR)를 보낼 수 있습니다. 눈 깜빡임과 입 모양 조정, OBS 연동, 번역과 문서 개선도 환영합니다.

1. [저장소를 포크](https://github.com/smilejsu82/akane-vtuber/fork)하고 변경할 내용에 맞춰 브랜치를 만듭니다.
2. 아래 명령으로 동작을 확인합니다. 화면을 바꿨다면 Chrome에서 무음 시연과 OBS 투명 배경도 확인해 보세요.
3. [Pull requests](https://github.com/smilejsu82/akane-vtuber/pulls)에서 원본 저장소의 `main`으로 PR을 보냅니다. 바꾼 이유와 테스트 환경, 결과를 적어 주시면 관리자가 검토합니다.

## 動作確認 · 동작 확인

Node.js 20+

```sh
node tests/studio-check.cjs
node tests/camera-check.cjs
node studio/server.cjs --offline
```

[日本語](http://127.0.0.1:18544/?lang=ja) · [한국어](http://127.0.0.1:18544/?lang=ko) · [OBS](http://127.0.0.1:18544/overlay)

画面の共有には無音デモを使い、個人情報、カメラ映像、配信キー、ゲーム本体のファイルは含めないでください。

화면을 공유할 때는 무음 시연을 활용하고 개인 정보, 카메라 원본, 방송 키, 게임 본편 파일은 제외해 주세요.
