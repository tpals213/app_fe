// src/utils/kakao.js
export function initKakao() {
  if (!window.Kakao) return;

  const kakao = window.Kakao;

  if (!kakao.isInitialized()) {
    kakao.init(process.env.REACT_APP_KAKAO_JS_API_KEY);
    // console.log("Kakao initialized:", kakao.isInitialized());
  }
}

export function openKakaoChannel() {
  if (!window.Kakao) return;

  const kakao = window.Kakao;
  if (!kakao.isInitialized()) return;

  // pf.kakao.com/_hAfxmn  →  channelPublicId: "_hAfxmn"
  kakao.Channel.addChannel({
    channelPublicId: "_hAfxmn",
  });
  // 또는 채널 추가 후 결과까지 보고 싶으면 followChannel 사용 가능
  // kakao.Channel.followChannel({ channelPublicId: "_hAfxmn" });
}
