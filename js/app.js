initTabs();
initCardio();
init1RM();
initMember();
initOnboarding();

if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      /* 오프라인 캐시는 부가 기능이므로 등록 실패해도 앱은 정상 동작 */
    });
  });
}
