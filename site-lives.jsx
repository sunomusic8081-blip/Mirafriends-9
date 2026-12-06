import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Camera, Mic, Video, Users, Heart, Flame, Sparkles, Smile, Send, X, Play, Check, Hand, MonitorUp, MessageCircle, Radio, RefreshCw} from 'lucide-react';

const REACTIONS = [
  {id:'heart',emoji:'❤️',label:'Coração'},
  {id:'fire',emoji:'🔥',label:'Fogo'},
  {id:'clap',emoji:'👏',label:'Palmas'},
  {id:'sparkles',emoji:'✨',label:'Brilho'},
  {id:'laugh',emoji:'😂',label:'Risada'}
];
const reactionEmoji = id => REACTIONS.find(x=>x.id===id)?.emoji || '✨';

function VideoTile({stream,label,muted=false,mode='camera'}){
  const ref=useRef(null);
  useEffect(()=>{if(ref.current)ref.current.srcObject=stream||null;},[stream]);
  return <div className="live-video-tile">
    {stream?.getVideoTracks?.().length?<video ref={ref} autoPlay playsInline muted={muted}/>:<div className="live-audio-tile"><Mic size={30}/><span>{mode==='audio'?'Transmissão de voz':label}</span></div>}
    <span className="live-video-label">{label}</span>
  </div>;
}

export default function LivePage({me,socket,notify,api}){
  const [items,setItems]=useState([]);const [loading,setLoading]=useState(true);const [showCreate,setShowCreate]=useState(false);
  const [title,setTitle]=useState('');const [mode,setMode]=useState('camera');const [visibility,setVisibility]=useState('friends');const [starting,setStarting]=useState(false);
  const [activeLive,setActiveLive]=useState(null);const [role,setRole]=useState('');const [participants,setParticipants]=useState([]);
  const [messages,setMessages]=useState([]);const [chatText,setChatText]=useState('');const [requests,setRequests]=useState([]);const [collabRequested,setCollabRequested]=useState(false);
  const [localStream,setLocalStream]=useState(null);const [remoteStreams,setRemoteStreams]=useState({});const [liveError,setLiveError]=useState('');const [floatingReactions,setFloatingReactions]=useState([]);
  const peersRef=useRef(new Map());const candidateQueueRef=useRef(new Map());const localStreamRef=useRef(null);const currentLiveRef=useRef(null);const roleRef=useRef('');const activeRef=useRef(true);const iceServersRef=useRef([{urls:['stun:stun.l.google.com:19302']}]);

  const loadLives=useCallback(async()=>{setLoading(true);try{const r=await api('/api/lives');setItems(r.items||[]);}catch(e){notify(e.message);}finally{setLoading(false);}},[api,notify]);
  useEffect(()=>{loadLives();},[loadLives]);

  const setStream=stream=>{localStreamRef.current=stream;setLocalStream(stream);};
  const stopMedia=useCallback(()=>{
    peersRef.current.forEach(pc=>{try{pc.close();}catch{}});peersRef.current.clear();candidateQueueRef.current.clear();
    localStreamRef.current?.getTracks?.().forEach(track=>{try{track.stop();}catch{}});
    localStreamRef.current=null;setLocalStream(null);setRemoteStreams({});
  },[]);

  const captureMedia=async(kind)=>{
    if(!navigator.mediaDevices)throw new Error('Este navegador não permite acessar câmera e microfone. Abra o MiraFriends em uma conexão HTTPS.');
    if(kind==='audio')return navigator.mediaDevices.getUserMedia({audio:true,video:false});
    if(kind==='screen'){
      if(!navigator.mediaDevices.getDisplayMedia)throw new Error('O compartilhamento de tela não é compatível com este navegador ou aparelho. Use um navegador compatível ou escolha câmera/voz.');
      const screen=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:20,max:30}},audio:false});
      let microphone=null;
      try{microphone=await navigator.mediaDevices.getUserMedia({audio:true,video:false});}catch{}
      const tracks=[...screen.getVideoTracks(),...(microphone?.getAudioTracks?.()||[])];
      const combined=new MediaStream(tracks);
      screen.getVideoTracks()[0]?.addEventListener('ended',()=>{combined.getVideoTracks().forEach(t=>t.stop());});
      return combined;
    }
    return navigator.mediaDevices.getUserMedia({audio:true,video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}}});
  };

  const sendSignal=useCallback((toUserId,signal)=>{
    if(!socket||!currentLiveRef.current)return;
    socket.emit('live:signal',{liveId:currentLiveRef.current.id,toUserId,signal});
  },[socket]);

  const makePeer=useCallback((remoteId,shouldOffer=false)=>{
    if(!currentLiveRef.current||!socket||remoteId===me?.id)return peersRef.current.get(remoteId);
    const existing=peersRef.current.get(remoteId);
    const pc=existing||new RTCPeerConnection({iceServers:iceServersRef.current});
    const existingTrackIds=new Set(pc.getSenders().map(sender=>sender.track?.id).filter(Boolean));
    localStreamRef.current?.getTracks?.().forEach(track=>{if(!existingTrackIds.has(track.id))pc.addTrack(track,localStreamRef.current);});
    pc.ontrack=event=>{
      const stream=event.streams?.[0];if(stream)setRemoteStreams(prev=>({...prev,[remoteId]:stream}));
    };
    pc.onicecandidate=event=>{if(event.candidate)sendSignal(remoteId,{candidate:event.candidate});};
    pc.onconnectionstatechange=()=>{
      if(['failed','closed','disconnected'].includes(pc.connectionState)){
        setRemoteStreams(prev=>{const next={...prev};delete next[remoteId];return next;});
        if(pc.connectionState==='failed'){try{pc.close();}catch{}peersRef.current.delete(remoteId);}
      }
    };
    peersRef.current.set(remoteId,pc);
    if(shouldOffer&&pc.signalingState==='stable'){
      pc.createOffer().then(offer=>pc.setLocalDescription(offer)).then(()=>sendSignal(remoteId,{description:pc.localDescription})).catch(()=>setLiveError('Não foi possível iniciar a conexão de mídia com um participante.'));
    }
    return pc;
  },[me?.id,socket,sendSignal]);

  const connectMediaPeers=useCallback((list)=>{
    if(!localStreamRef.current||!me?.id)return;
    const people=list||[];
    const broadcasters=people.filter(person=>['host','cohost'].includes(person.role)).map(person=>String(person.user_id)).concat(['host','cohost'].includes(roleRef.current)?[String(me.id)]:[]).sort();
    const firstBroadcaster=broadcasters[0]||String(me.id);
    people.forEach(person=>{
      const remoteId=String(person.user_id||'');
      if(!remoteId||remoteId===String(me.id))return;
      const amBroadcaster=['host','cohost'].includes(roleRef.current);
      const remoteBroadcaster=['host','cohost'].includes(person.role);
      // Para espectadores, só o primeiro anfitrião/colaborador inicia o offer.
      // Entre quem transmite, a comparação estável de IDs escolhe um único offer.
      const shouldOffer=amBroadcaster&&(remoteBroadcaster?String(me.id)<remoteId:String(me.id)===firstBroadcaster);
      if(shouldOffer||peersRef.current.has(remoteId))makePeer(remoteId,shouldOffer);
    });
  },[me?.id,makePeer]);

  const enterRoom=useCallback(async(id,joined)=>{
    currentLiveRef.current=joined.live;roleRef.current=joined.role;setActiveLive(joined.live);setRole(joined.role);
    setParticipants(joined.participants||[]);setMessages(joined.messages||[]);setCollabRequested(false);setRequests([]);setLiveError('');
    try{const ice=await api(`/api/lives/${id}/ice-config`);if(Array.isArray(ice.iceServers))iceServersRef.current=ice.iceServers;}catch{}
    socket?.emit('live:enter',{liveId:id});
    if(joined.role==='host'){
      api(`/api/lives/${id}/collab-requests`).then(r=>setRequests(r.items||[])).catch(()=>{});
    }
    connectMediaPeers(joined.participants||[]);
  },[api,socket,connectMediaPeers]);

  const openLive=async live=>{
    try{
      const joined=await api(`/api/lives/${live.id}/join`,{method:'POST'});
      await enterRoom(live.id,{...joined,live:joined.live||live});
    }catch(e){notify(e.message);}
  };

  const createLive=async()=>{
    if(title.trim().length<3)return notify('Dê um título de pelo menos 3 caracteres.');
    setStarting(true);let stream=null;
    try{
      stream=await captureMedia(mode);
      const result=await api('/api/lives',{method:'POST',body:{title:title.trim(),mode,visibility}});
      setStream(stream);setShowCreate(false);setTitle('');
      await enterRoom(result.live.id,{...result,live:result.live,participants:[{user_id:me.id,role:'host',username:me.username,display_name:me.display_name}]});
      notify('Sua live começou.');loadLives();
    }catch(e){stream?.getTracks?.().forEach(track=>track.stop());notify(e.message);}
    finally{setStarting(false);}
  };

  const activateMedia=async()=>{
    if(!activeLive)return;
    try{
      const stream=await captureMedia(activeLive.mode);setStream(stream);
      const updated=await api(`/api/lives/${activeLive.id}`);setParticipants(updated.participants||[]);connectMediaPeers(updated.participants||[]);
      notify('Câmera, tela ou microfone conectado à live.');
    }catch(e){setLiveError(e.message);notify(e.message);}
  };

  const leaveLive=async(end=false)=>{
    const live=currentLiveRef.current;if(!live)return;
    try{await api(`/api/lives/${live.id}/${end?'end':'leave'}`,{method:'POST'});}catch(e){notify(e.message);}
    socket?.emit('live:leave',{liveId:live.id});stopMedia();currentLiveRef.current=null;setActiveLive(null);setRole('');setParticipants([]);setMessages([]);setRequests([]);setCollabRequested(false);setLiveError('');loadLives();
  };

  const sendMessage=async()=>{
    const content=chatText.trim();if(!content||!activeLive)return;
    setChatText('');try{const r=await api(`/api/lives/${activeLive.id}/messages`,{method:'POST',body:{content}});if(!socket?.connected&&r.message)setMessages(prev=>[...prev.filter(x=>x.id!==r.message.id),r.message]);}catch(e){setChatText(content);notify(e.message);}
  };

  const sendReaction=async reaction=>{
    if(!activeLive)return;try{await api(`/api/lives/${activeLive.id}/reactions`,{method:'POST',body:{reaction}});}catch(e){notify(e.message);}
  };

  const requestCollab=async()=>{
    if(!activeLive)return;
    try{
      if(!localStreamRef.current)setStream(await captureMedia('camera'));
      await api(`/api/lives/${activeLive.id}/collab-requests`,{method:'POST'});
      setCollabRequested(true);notify('Solicitação de colaboração enviada.');
    }catch(e){notify(e.message);}
  };

  const respondCollab=async(requestId,accept)=>{
    if(!activeLive)return;try{await api(`/api/lives/${activeLive.id}/collab-requests/${requestId}/respond`,{method:'POST',body:{accept}});setRequests(prev=>prev.filter(x=>x.id!==requestId));if(accept){const updated=await api(`/api/lives/${activeLive.id}`);setParticipants(updated.participants||[]);connectMediaPeers(updated.participants||[]);} }catch(e){notify(e.message);}
  };

  useEffect(()=>{
    if(!socket||!activeLive)return;
    const onParticipants=payload=>{
      if(payload.liveId!==activeLive.id)return;
      const nextParticipants=payload.participants||[];
      setParticipants(nextParticipants);
      const activeIds=new Set(nextParticipants.map(person=>String(person.user_id)));
      peersRef.current.forEach((pc,userId)=>{
        if(!activeIds.has(String(userId))){try{pc.close();}catch{}peersRef.current.delete(userId);candidateQueueRef.current.delete(userId);}
      });
      setRemoteStreams(prev=>Object.fromEntries(Object.entries(prev).filter(([userId])=>activeIds.has(String(userId)))));
      if(payload.action==='joined'||payload.action==='promoted')connectMediaPeers(nextParticipants);
    };
    const onMessage=message=>{if(message.live_id===activeLive.id)setMessages(prev=>prev.some(x=>x.id===message.id)?prev:[...prev,message]);};
    const onReaction=reaction=>{
      if(reaction.live_id!==activeLive.id)return;
      const id=`${reaction.id||Date.now()}-${Math.random()}`;setFloatingReactions(prev=>[...prev,{...reaction,localId:id}].slice(-8));
      setTimeout(()=>setFloatingReactions(prev=>prev.filter(x=>x.localId!==id)),2600);
    };
    const onRequest=request=>{if(request.liveId===activeLive.id&&roleRef.current==='host')setRequests(prev=>prev.some(x=>x.id===request.id)?prev:[...prev,request]);};
    const onApproved=payload=>{if(payload.liveId!==activeLive.id||payload.userId!==me?.id)return;roleRef.current='cohost';setRole('cohost');setCollabRequested(false);api(`/api/lives/${activeLive.id}`).then(updated=>{setParticipants(updated.participants||[]);connectMediaPeers(updated.participants||[]);}).catch(()=>{});notify('Sua colaboração foi aprovada. Você entrou na transmissão.');};
    const onResponse=payload=>{if(payload.liveId===activeLive.id&&payload.userId===me?.id&&payload.status==='declined'){setCollabRequested(false);stopMedia();notify('O anfitrião recusou a solicitação de colaboração.');}};
    const onSignal=async payload=>{
      if(payload.liveId!==activeLive.id||!payload.fromUserId)return;
      const pc=makePeer(payload.fromUserId,false);if(!pc)return;const signal=payload.signal||{};
      try{
        if(signal.description){
          await pc.setRemoteDescription(new RTCSessionDescription(signal.description));
          if(signal.description.type==='offer'){
            const answer=await pc.createAnswer();await pc.setLocalDescription(answer);sendSignal(payload.fromUserId,{description:pc.localDescription});
          }
          const queued=candidateQueueRef.current.get(payload.fromUserId)||[];candidateQueueRef.current.delete(payload.fromUserId);
          for(const candidate of queued)await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }else if(signal.candidate){
          if(pc.remoteDescription)await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
          else candidateQueueRef.current.set(payload.fromUserId,[...(candidateQueueRef.current.get(payload.fromUserId)||[]),signal.candidate]);
        }
      }catch{setLiveError('A conexão de áudio/vídeo falhou. Confira a rede ou a configuração TURN do servidor.');}
    };
    const onEnded=payload=>{if(payload.liveId!==activeLive.id)return;stopMedia();currentLiveRef.current=null;setActiveLive(null);setRole('');notify('Esta live foi encerrada pelo anfitrião.');loadLives();};
    socket.on('live:participants',onParticipants);socket.on('live:message',onMessage);socket.on('live:reaction',onReaction);socket.on('live:collab-request',onRequest);socket.on('live:collab-approved',onApproved);socket.on('live:collab-response',onResponse);socket.on('live:signal',onSignal);socket.on('live:ended',onEnded);
    return()=>{socket.off('live:participants',onParticipants);socket.off('live:message',onMessage);socket.off('live:reaction',onReaction);socket.off('live:collab-request',onRequest);socket.off('live:collab-approved',onApproved);socket.off('live:collab-response',onResponse);socket.off('live:signal',onSignal);socket.off('live:ended',onEnded);};
  },[socket,activeLive?.id,me?.id,makePeer,sendSignal,connectMediaPeers,notify,stopMedia,loadLives,api]);

  useEffect(()=>{activeRef.current=true;return()=>{activeRef.current=false;const live=currentLiveRef.current;if(live)api(`/api/lives/${live.id}/leave`,{method:'POST'}).catch(()=>{});stopMedia();};},[api,stopMedia]);

  return <div className="live-page">
    <div className="section-heading"><div><h2><Radio size={21} style={{verticalAlign:'-4px',marginRight:7}}/>Lives</h2><p>Transmissões com comentários, colaboração e reações. Sem presentes virtuais.</p></div><button className="primary-button" onClick={()=>setShowCreate(true)}><Play size={16}/>Iniciar live</button></div>
    <div className="panel live-safety-note"><b>Antes de transmitir</b><span>Escolha quem pode assistir e confira o que aparece na câmera ou na tela. Lives usam permissões do navegador e conexão HTTPS.</span></div>
    {loading?<div className="empty-state">Carregando lives...</div>:items.length?<div className="live-list">{items.map(live=><article className="panel live-list-card" key={live.id}><div className="live-list-art"><span className="live-now-dot"/>AO VIVO<div className="live-art-icon">{live.mode==='audio'?<Mic/>:live.mode==='screen'?<MonitorUp/>:<Camera/>}</div></div><div className="live-list-info"><b>{live.title}</b><span className="tiny muted">{live.host_display_name||live.host_username} · {live.visibility==='friends'?'Somente amigos':'Pública'}</span><span className="tiny muted"><Users size={13} style={{verticalAlign:'-2px'}}/> {live.participant_count} participantes · {live.mode==='audio'?'Só voz':live.mode==='screen'?'Compartilhamento de tela':'Câmera'}</span><button className="primary-button" onClick={()=>openLive(live)}>{live.joined_by_me?'Voltar à live':'Assistir'}</button></div></article>)}</div>:<div className="panel live-empty"><div className="live-empty-icon"><Radio size={28}/></div><h3>Nenhuma live acontecendo</h3><p>Quando alguém iniciar uma transmissão disponível para sua conta, ela aparecerá aqui.</p><button className="soft-button" onClick={loadLives}><RefreshCw size={15}/>Atualizar</button></div>}

    {showCreate&&<div className="modal-backdrop"><div className="modal live-create-modal"><div className="row spread"><h2>Começar uma live</h2><button className="icon-button" onClick={()=>setShowCreate(false)}><X/></button></div><label className="field-label">Título da transmissão</label><input className="field" value={title} onChange={e=>setTitle(e.target.value)} maxLength={80} placeholder="Ex.: Conversando sobre Miraculous"/><label className="field-label">O que deseja transmitir?</label><div className="live-mode-options"><button className={mode==='camera'?'selected':''} onClick={()=>setMode('camera')}><Camera size={20}/><b>Câmera</b><small>Rosto e microfone</small></button><button className={mode==='screen'?'selected':''} onClick={()=>setMode('screen')}><MonitorUp size={20}/><b>Tela</b><small>Compartilhar a tela e voz</small></button><button className={mode==='audio'?'selected':''} onClick={()=>setMode('audio')}><Mic size={20}/><b>Só voz</b><small>Microfone, sem câmera</small></button></div><label className="field-label">Quem pode assistir?</label><select className="field" value={visibility} onChange={e=>setVisibility(e.target.value)}><option value="friends">Somente amigos (recomendado)</option><option value="public">Público</option></select>{mode==='screen'&&<p className="tiny muted">Ao compartilhar a tela, notificações e outras janelas podem ficar visíveis. Revise o que está aberto antes de iniciar. Alguns navegadores móveis não oferecem compartilhamento de tela.</p>}<div className="modal-actions"><button className="soft-button" onClick={()=>setShowCreate(false)}>Cancelar</button><button className="primary-button" disabled={starting||title.trim().length<3} onClick={createLive}>{starting?'Conectando...':'Iniciar transmissão'}</button></div></div></div>}

    {activeLive&&<div className="modal-backdrop live-backdrop"><div className="live-room">
      <header className="live-room-header"><div><span className="live-now-label"><i/> AO VIVO</span><h2>{activeLive.title}</h2><span className="tiny muted">{participants.length} participantes · {role==='host'?'Você é o anfitrião':role==='cohost'?'Colaborador':'Espectador'}</span></div><button className="icon-button" onClick={()=>leaveLive(role==='host')} title={role==='host'?'Encerrar live':'Sair da live'}><X/></button></header>
      <div className="live-room-content"><section className="live-broadcast-column"><div className="live-stage-grid">
        {(localStream&&['host','cohost'].includes(role))&&<VideoTile stream={localStream} label={role==='host'?'Você · anfitrião':'Você · colaborador'} muted mode={activeLive.mode}/>}
        {participants.filter(p=>p.user_id!==me?.id).map(p=>remoteStreams[p.user_id]?<VideoTile key={p.user_id} stream={remoteStreams[p.user_id]} label={p.display_name||p.username} mode={activeLive.mode}/>:<div className="live-video-tile live-person-placeholder" key={p.user_id}><div className="live-person-circle">{(p.display_name||p.username||'?').slice(0,1).toUpperCase()}</div><span>{p.display_name||p.username} · {p.role==='cohost'?'colaborador':p.role==='host'?'anfitrião':'assistindo'}</span></div>)}
        {!participants.length&&<div className="live-video-tile live-person-placeholder"><Radio size={28}/><span>Aguardando participantes...</span></div>}
      </div>
      {liveError&&<div className="live-error">{liveError}</div>}
      {['host','cohost'].includes(role)&&!localStream&&<button className="soft-button live-enable-media" onClick={activateMedia}><Camera size={16}/>Ativar câmera/microfone</button>}
      {role==='viewer'&&<button className="soft-button live-enable-media" onClick={requestCollab} disabled={collabRequested}><Hand size={16}/>{collabRequested?'Solicitação enviada':'Pedir para colaborar'}</button>}
      <div className="live-reaction-bar">{REACTIONS.map(r=><button key={r.id} title={r.label} onClick={()=>sendReaction(r.id)}>{r.emoji}</button>)}</div>
      {floatingReactions.length>0&&<div className="live-floating-reactions" aria-live="polite">{floatingReactions.map(r=><span key={r.localId}>{reactionEmoji(r.reaction)}</span>)}</div>}
      {role==='host'&&requests.length>0&&<div className="live-requests"><b>Pedidos para colaborar</b>{requests.map(r=><div key={r.id} className="row spread"><span className="small">{r.display_name||r.username}</span><div className="row"><button className="icon-button" title="Aceitar" onClick={()=>respondCollab(r.id,true)}><Check size={17}/></button><button className="icon-button" title="Recusar" onClick={()=>respondCollab(r.id,false)}><X size={17}/></button></div></div>)}</div>}
      </section><aside className="live-chat-column"><div className="live-chat-heading"><MessageCircle size={17}/> Comentários</div><div className="live-chat-messages">{messages.map(m=><div className="live-chat-message" key={m.id}><b>{m.display_name||m.username}</b><span>{m.content}</span></div>)}</div><div className="live-chat-compose"><input className="field" value={chatText} onChange={e=>setChatText(e.target.value)} maxLength={500} placeholder="Escreva um comentário..." onKeyDown={e=>e.key==='Enter'&&sendMessage()}/><button className="primary-button" onClick={sendMessage} disabled={!chatText.trim()}><Send size={16}/></button></div><div className="live-participant-list"><b><Users size={15}/> Participantes</b>{participants.map(p=><div className="tiny" key={p.user_id}>{p.display_name||p.username} <span className="muted">· {p.role==='host'?'anfitrião':p.role==='cohost'?'colab':'espectador'}</span></div>)}</div></aside></div>
      <footer className="live-room-footer"><span className="tiny muted">{activeLive.visibility==='friends'?'Live visível para amigos':'Live pública'}</span><button className="danger-button" onClick={()=>leaveLive(role==='host')}>{role==='host'?'Encerrar live':'Sair da live'}</button></footer>
    </div></div>}
  </div>;
}
