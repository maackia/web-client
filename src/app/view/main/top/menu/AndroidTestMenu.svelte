<script lang="ts">
  import { onMount } from 'svelte';
  import DefaultMenuItem from './DefaultSettingMenuItem.svelte';

  const releases = 'https://github.com/Kandelion/mycast-android-releases/releases/latest';
  let android = false;
  let downloading = false;
  let panel: HTMLDialogElement;
  onMount(() => {
    android = /Android/i.test(navigator.userAgent);
  });
</script>

{#if android}
  <DefaultMenuItem name="Android 앱 다운로드" icon="fas fa-mobile" menuClick={() => { downloading = false; panel.showModal(); }} />
  <dialog bind:this={panel} aria-labelledby="android-test-title">
    <h3 id="android-test-title">{downloading ? '출처를 알 수 없는 앱 설치 허용' : 'MyCast Android'}</h3>
    {#if !downloading}
      <p>Android 8 이상에서 설치할 수 있습니다. Google 계정이나 테스트 그룹 가입은 필요 없습니다.</p>
      <p>처음 설치할 때는 MyCast.apk를 열고 보안 안내에서 <strong>설정</strong>을 눌러 설치를 허용해 주세요.</p>
    {:else}
      <ol aria-live="polite">
        <li>다운로드가 끝나면 알림이나 다운로드 목록에서 <strong>MyCast.apk</strong>를 여세요.</li>
        <li>설치가 차단되면 Android 안내에서 <strong>설정</strong>을 누르세요. 바로 설치 화면이 뜨면 이 단계는 건너뛰세요.</li>
        <li>파일을 연 앱의 <strong>이 출처 허용</strong>을 켠 뒤 돌아와 <strong>설치</strong>를 누르세요.</li>
      </ol>
      <details>
        <summary>설정 버튼이 보이지 않나요?</summary>
        <p>휴대전화 설정에서 ‘출처를 알 수 없는 앱 설치’ 또는 ‘알 수 없는 앱 설치’를 검색하세요. APK를 연 앱(Chrome, 삼성 인터넷, 내 파일 등)만 선택하세요.</p>
      </details>
      <p>공식 MyCast.apk만 설치하세요. 설치가 끝나면 브라우저나 파일 관리자의 권한은 꺼도 됩니다.</p>
    {/if}
    <a href={releases + '/download/MyCast.apk'} target="_blank" rel="noopener noreferrer"
      on:click={() => { downloading = true; panel.scrollTop = 0; }}>
      {downloading ? 'APK 다시 다운로드' : '최신 APK 다운로드'}
    </a>
    <p>자동 업데이트는 앱 설정 → 앱 정보에서 켤 수 있습니다. MyCast 설치 권한은 별도로 허용해 주세요. 기기에 따라 설치 확인이 필요합니다.</p>
    <p>개발용 앱과 서명이 다르면 덮어쓸 수 없습니다. 기존 앱을 삭제하면 기기에 저장된 설정과 로그인 정보가 사라집니다.</p>
    <a class="notes" href={releases} target="_blank" rel="noopener noreferrer">버전 및 변경 내역 보기</a>
    <form method="dialog"><button>닫기</button></form>
  </dialog>
{/if}

<style>
  dialog {
    box-sizing: border-box;
    width: min(92vw, 26rem);
    max-height: 85vh;
    margin: auto;
    border: 0;
    border-radius: 14px;
    padding: 20px;
    color: var(--primary-foreground-color);
    background: var(--primary-background-color, #24262e);
    text-align: left;
    white-space: normal;
  }
  dialog::backdrop { background: rgb(0 0 0 / 60%); }
  h3 { margin: 0; font-size: 18px; }
  ol { padding-left: 22px; }
  li { margin-bottom: 10px; }
  summary { cursor: pointer; font-weight: 600; }
  p, ol, details { margin: 14px 0; line-height: 1.55; font-size: 14px; word-break: keep-all; }
  a, button {
    display: block;
    width: 100%;
    box-sizing: border-box;
    padding: 12px;
    font: inherit;
    text-align: center;
    text-decoration: none;
    border-radius: 8px;
    background: #b62155;
    color: white;
    border: 0;
  }
  .notes { background: transparent; color: inherit; text-decoration: underline; }
  button { background: transparent; color: inherit; border: 1px solid currentColor; }
</style>
