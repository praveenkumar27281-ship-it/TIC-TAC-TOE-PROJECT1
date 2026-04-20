import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

/**
 * Peer-to-peer voice chat for a 2-player game room.
 * Uses Supabase Realtime broadcast as the WebRTC signaling channel.
 *
 * The lexicographically smaller peer id is the "polite" peer; the other
 * creates the offer. This avoids glare without negotiationneeded races.
 */
export function useVoiceChat(roomCode: string, peerId: string) {
  const [enabled, setEnabled] = useState(false);
  const [connected, setConnected] = useState(false);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const remotePeerRef = useRef<string | null>(null);

  const cleanup = useCallback(() => {
    pcRef.current?.close();
    pcRef.current = null;
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = null;
    }
    remotePeerRef.current = null;
    setConnected(false);
  }, []);

  const send = (event: string, payload: any) => {
    channelRef.current?.send({ type: 'broadcast', event, payload });
  };

  const createPeer = useCallback(() => {
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });

    pc.onicecandidate = (e) => {
      if (e.candidate) send('ice', { from: peerId, candidate: e.candidate });
    };

    pc.ontrack = (e) => {
      if (remoteAudioRef.current) {
        remoteAudioRef.current.srcObject = e.streams[0];
        remoteAudioRef.current.play().catch(() => {});
        setConnected(true);
      }
    };

    pc.onconnectionstatechange = () => {
      if (
        pc.connectionState === 'failed' ||
        pc.connectionState === 'disconnected' ||
        pc.connectionState === 'closed'
      ) {
        setConnected(false);
      }
    };

    pcRef.current = pc;
    return pc;
  }, [peerId]);

  const start = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      localStreamRef.current = stream;

      const pc = createPeer();
      stream.getTracks().forEach((t) => pc.addTrack(t, stream));

      const channel = supabase.channel(`voice-${roomCode}`, {
        config: { broadcast: { self: false } },
      });
      channelRef.current = channel;

      channel
        .on('broadcast', { event: 'hello' }, async ({ payload }) => {
          if (payload.from === peerId) return;
          remotePeerRef.current = payload.from;
          // Only the larger id initiates the offer to avoid glare.
          if (peerId > payload.from && pc.signalingState === 'stable') {
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            send('offer', { from: peerId, sdp: offer });
          } else {
            send('hello-ack', { from: peerId });
          }
        })
        .on('broadcast', { event: 'hello-ack' }, async ({ payload }) => {
          if (payload.from === peerId) return;
          remotePeerRef.current = payload.from;
          if (peerId > payload.from && pc.signalingState === 'stable') {
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            send('offer', { from: peerId, sdp: offer });
          }
        })
        .on('broadcast', { event: 'offer' }, async ({ payload }) => {
          if (payload.from === peerId) return;
          remotePeerRef.current = payload.from;
          await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          send('answer', { from: peerId, sdp: answer });
        })
        .on('broadcast', { event: 'answer' }, async ({ payload }) => {
          if (payload.from === peerId) return;
          if (pc.signalingState === 'have-local-offer') {
            await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          }
        })
        .on('broadcast', { event: 'ice' }, async ({ payload }) => {
          if (payload.from === peerId) return;
          try {
            await pc.addIceCandidate(new RTCIceCandidate(payload.candidate));
          } catch {
            /* ignore late candidates */
          }
        })
        .on('broadcast', { event: 'bye' }, ({ payload }) => {
          if (payload.from === peerId) return;
          setConnected(false);
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            send('hello', { from: peerId });
          }
        });

      setEnabled(true);
    } catch (e: any) {
      setError(e?.message || 'Microphone unavailable');
      cleanup();
      setEnabled(false);
    }
  }, [roomCode, peerId, createPeer, cleanup]);

  const stop = useCallback(() => {
    send('bye', { from: peerId });
    cleanup();
    setEnabled(false);
    setMuted(false);
  }, [cleanup, peerId]);

  const toggleMute = useCallback(() => {
    const tracks = localStreamRef.current?.getAudioTracks() ?? [];
    const next = !muted;
    tracks.forEach((t) => (t.enabled = !next));
    setMuted(next);
  }, [muted]);

  useEffect(() => () => cleanup(), [cleanup]);

  return { enabled, connected, muted, error, start, stop, toggleMute, remoteAudioRef };
}
