import { observable, reaction, runInAction } from 'mobx';
import { AppState, UIState } from '@/controllers/interface/uiState';
import type { InProcessApi } from '../_api/host';
import { EventBus } from '@/core/eventBus';

export const voiceState = observable({ on: false, busy: false, ready: false, error: '', playbackBlocked: false });
type Peer = { pc: RTCPeerConnection; audio: HTMLAudioElement; pending: RTCIceCandidateInit[]; chain: Promise<void> };
const peers = new Map<string, Peer>();
let stream: MediaStream | null = null;
let api: InProcessApi | undefined;
let timer: ReturnType<typeof setInterval> | undefined;
let handshake: ReturnType<typeof setTimeout> | undefined;
let generation = 0;
let self = '';
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function send(value: unknown): void {
  try { api?.sendPacket(encoder.encode(JSON.stringify(value))); } catch { /* Socket or module closed. */ }
}
function closePeer(name: string): void {
  const peer = peers.get(name);
  if (!peer) return;
  peers.delete(name);
  peer.pc.onicecandidate = null;
  peer.pc.ontrack = null;
  peer.pc.close();
  peer.audio.pause();
  peer.audio.srcObject = null;
  peer.audio.remove();
}
export function stopVoice(notify = true): void {
  generation++;
  if (notify && voiceState.on) send({ op: 'leave' });
  if (timer) clearInterval(timer);
  if (handshake) clearTimeout(handshake);
  handshake = undefined;
  timer = undefined;
  for (const name of [...peers.keys()]) closePeer(name);
  stream?.getTracks().forEach(track => track.stop());
  stream = null;
  self = '';
  runInAction(() => { voiceState.on = false; voiceState.busy = false; voiceState.ready = false; voiceState.playbackBlocked = false; });
}
export async function startVoice(): Promise<void> {
  if (voiceState.on || voiceState.busy || !api) return;
  const attempt = ++generation;
  runInAction(() => { voiceState.busy = true; voiceState.error = ''; });
  try {
    if (!navigator.mediaDevices?.getUserMedia || typeof RTCPeerConnection === 'undefined') throw new Error('unsupported');
    const media = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    if (attempt !== generation) { media.getTracks().forEach(t => t.stop()); return; }
    stream = media;
    runInAction(() => { voiceState.on = true; voiceState.busy = false; });
    send({ op: 'join' });
    handshake = setTimeout(() => {
      if (!voiceState.ready) {
        stopVoice(false);
        runInAction(() => { voiceState.error = 'server'; });
      }
    }, 8000);
    timer = setInterval(() => send({ op: 'sync' }), 3000);
  } catch {
    if (attempt !== generation) return;
    stopVoice(false);
    runInAction(() => { voiceState.error = 'permission'; });
  }
}
export function resumeVoiceAudio(): void {
  void Promise.all([...peers.values()].map(p => p.audio.play())).then(() => {
    runInAction(() => { voiceState.playbackBlocked = false; });
  }).catch(() => {});
}
function peerFor(name: string): Peer {
  const existing = peers.get(name);
  if (existing) return existing;
  // The consent dialog explains the external STUN service and peer IP exchange.
  const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
  const audio = document.createElement('audio');
  audio.autoplay = true;
  audio.hidden = true;
  document.body.appendChild(audio);
  const peer: Peer = { pc, audio, pending: [], chain: Promise.resolve() };
  peers.set(name, peer);
  for (const track of stream?.getTracks() ?? []) pc.addTrack(track, stream!);
  pc.onicecandidate = e => {
    if (e.candidate && voiceState.on) send({ op: 'signal', target: name, data: { candidate: e.candidate.toJSON() } });
  };
  pc.ontrack = e => {
    audio.srcObject = e.streams[0] ?? new MediaStream([e.track]);
    void audio.play().catch(() => runInAction(() => { voiceState.playbackBlocked = true; }));
  };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed' || pc.connectionState === 'closed') closePeer(name);
  };
  return peer;
}
function enqueue(name: string, fn: (peer: Peer) => Promise<void>): void {
  if (!voiceState.on || !stream) return;
  const peer = peerFor(name);
  peer.chain = peer.chain.then(async () => {
    if (peers.get(name) === peer) await fn(peer);
  }).catch(() => closePeer(name));
}
async function describe(name: string, peer: Peer, description: RTCSessionDescriptionInit): Promise<void> {
  await peer.pc.setLocalDescription(description);
  send({ op: 'signal', target: name, data: { description: peer.pc.localDescription?.toJSON() } });
}
function receive(bytes: Uint8Array): void {
  if (!voiceState.on) return;
  let msg: { kind?: string; self?: string; peers?: string[]; from?: string; data?: { description?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit } };
  try { msg = JSON.parse(decoder.decode(bytes)); } catch { return; }
  if (msg.kind === 'full') {
    stopVoice(false);
    runInAction(() => { voiceState.error = 'full'; });
  } else if (msg.kind === 'peers' && typeof msg.self === 'string' && Array.isArray(msg.peers)) {
    if (handshake) clearTimeout(handshake);
    handshake = undefined;
    runInAction(() => { voiceState.ready = true; });
    self = msg.self;
    const allowed = new Set(msg.peers.filter(n => typeof n === 'string' && n !== self));
    for (const name of [...peers.keys()]) if (!allowed.has(name)) closePeer(name);
    for (const name of allowed) {
      if (self < name && !peers.has(name)) enqueue(name, async peer => describe(name, peer, await peer.pc.createOffer()));
    }
  } else if (msg.kind === 'signal' && typeof msg.from === 'string' && msg.data) {
    const name = msg.from;
    const { description, candidate } = msg.data;
    enqueue(name, async peer => {
      if (description && (description.type === 'offer' || description.type === 'answer')) {
        await peer.pc.setRemoteDescription(description);
        for (const ice of peer.pending.splice(0)) await peer.pc.addIceCandidate(ice);
        if (description.type === 'offer') await describe(name, peer, await peer.pc.createAnswer());
      } else if (candidate) {
        if (peer.pc.remoteDescription) await peer.pc.addIceCandidate(candidate);
        else peer.pending.push(candidate);
      }
    });
  }
}
export function installVoice(moduleApi?: InProcessApi): void {
  api = moduleApi;
  if (!api) return;
  api.onPacket(receive);
  api.onMapChange(() => { if (voiceState.on) { for (const name of [...peers.keys()]) closePeer(name); send({ op: 'join' }); } });
  EventBus.on('wsClosed', () => stopVoice(false));
  reaction(() => AppState.uiState, state => { if (state !== UIState.World) stopVoice(); });
}
