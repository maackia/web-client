<script lang="ts">
  import type { User } from '../../../model/user/User';
  import { ChatNetworkService } from '../../../service/ChatNetworkService';
  import ChatSenderList from './ChatSenderList.svelte';
  import ChatSenderEntry from './ChatSenderEntry.svelte';
  import ChatUserEntry from './ChatUserEntry.svelte';

  import { onMount } from 'svelte';
  import { NotifyUserService } from '../../../model/notification/NotifyUserService';
  import { SessionService } from '../../../service/SessionService';
  import { WindowService } from '../../../service/WindowService';
  type Person = {hash:string; nickname:string; callable?:boolean};
  let recent: Person[] = [];
  let status = '';
  async function request(action: 'recent'|'call', hash?:string) {
    return fetch('https://mycast.xyz:8002/push/'+action, {
      method:'POST', redirect:'error',
      headers:{Authorization:'Bearer '+SessionService.getPrivateKey(),'Content-Type':'application/json'},
      body:JSON.stringify({hash})
    });
  }
  onMount(() => {
    request('recent').then(async r => {
      if (!r.ok) throw Error();
      recent = await r.json();
    }).catch(() => status='최근 접속자를 불러오지 못했습니다.');
  });
  function call(p:Person) {
    if (p.callable === false) return;
    WindowService.openModal('notify-user');
    NotifyUserService.setTarget({
      hash:p.hash, icon:'', nickname:p.nickname,
      callOffline: async () => {
        const r=await request('call',p.hash).catch(() => { throw Error('호출에 실패했습니다.'); });
        if (!r.ok) throw Error(r.status===429?'잠시 후 다시 시도해 주세요.':'지금은 호출할 수 없습니다.');
        status='호출 요청을 보냈습니다.';
      }
    });
  }
  $: offline = recent.filter(p=>!users.some(u=>u.hash===p.hash));
  let users: User[] = [];

  onMount(() => ChatNetworkService.applyUsersEvent.subscribe((it) => (users = it)));
</script>

<ChatSenderList title="채팅 접속자" length={users.length}>
  {#each users as { hash, icon, nickname, computer, mobile }}
    <ChatUserEntry {hash} {icon} {nickname} isComputer={computer} isMobile={mobile} />
  {/each}
  {#if offline.length || status}
    <div class="recent">최근 접속자</div>
    <div role="status">{status}</div>
    {#each offline as p}
      <div class="offline" class:disabled={p.callable===false}>
        <ChatSenderEntry hash={p.hash} nickname={p.nickname} on:onentryclick={()=>call(p)}>
          <span>{p.callable===false?'호출 불가':'호출'}</span>
        </ChatSenderEntry>
      </div>
    {/each}
  {/if}
</ChatSenderList>
<style>
  .recent {padding:10px; font-weight:bold}
  .offline {border-bottom:1px solid var(--primary-hoverground-color);cursor:pointer}
  .disabled {opacity:.72;cursor:default}
  span {display:block;text-align:center;font-size:12px;line-height:30px;white-space:nowrap}
</style>
