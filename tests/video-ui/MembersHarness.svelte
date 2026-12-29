<script lang="ts">
  import '../../static/global.css';
  import ChatUserList from '../../src/app/view/chat/user/ChatUserList.svelte';
  import ModalLayer from '../../src/app/view/modal/ModalLayer.svelte';
  import { SessionService } from '../../src/app/service/SessionService';
  SessionService.setPrivateKey('fixture-owner');
</script>

<div class="panel"><ChatUserList /></div>
<ModalLayer />

<style>
  :global(:root) {
    --primary-background-color: #282c34;
    --primary-hoverground-color: #202225;
    --primary-foreground-color: white;
    --primary-activeground-color: #ff4081;
  }
  :global(body) { margin: 0; background: #111; }
  .panel { width: 300px; height: 420px; }
</style>
