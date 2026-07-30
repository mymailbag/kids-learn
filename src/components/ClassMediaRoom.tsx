"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import type { ClassParticipant, RtcSignal } from "@/lib/types";

const ICE_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun.cloudflare.com:3478" },
];

type Props = {
  code: string;
  userId: string;
  displayName: string;
  role: "teacher" | "student" | "monitor";
  disabled?: boolean;
};

type RemoteTile = {
  userId: string;
  displayName: string;
  stream: MediaStream;
};

export function ClassMediaRoom({ code, userId, displayName, role, disabled }: Props) {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const cameraTrackRef = useRef<MediaStreamTrack | null>(null);
  const screenTrackRef = useRef<MediaStreamTrack | null>(null);
  const peersRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const pendingIceRef = useRef<Map<string, RTCIceCandidateInit[]>>(new Map());
  const makingOfferRef = useRef<Set<string>>(new Set());
  const micOnRef = useRef(true);
  const camOnRef = useRef(true);
  const [joined, setJoined] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState("");
  const [statusHint, setStatusHint] = useState("");
  const [participants, setParticipants] = useState<ClassParticipant[]>([]);
  const [remotes, setRemotes] = useState<RemoteTile[]>([]);

  const sendSignal = useCallback(
    async (to: string, type: RtcSignal["type"], payload: unknown) => {
      await api("/api/classes", {
        method: "POST",
        json: { action: "signal", code, to, type, payload },
      });
    },
    [code],
  );

  const ackSignals = useCallback(
    async (ids: string[]) => {
      if (!ids.length) return;
      await api("/api/classes", {
        method: "POST",
        json: { action: "ackSignals", code, ids },
      });
    },
    [code],
  );

  const upsertRemote = useCallback((peerId: string, stream: MediaStream, name: string) => {
    setRemotes((prev) => {
      const rest = prev.filter((r) => r.userId !== peerId);
      return [...rest, { userId: peerId, displayName: name, stream }];
    });
  }, []);

  const removeRemote = useCallback((peerId: string) => {
    setRemotes((prev) => prev.filter((r) => r.userId !== peerId));
  }, []);

  const flushIce = useCallback(async (peerId: string, pc: RTCPeerConnection) => {
    const queued = pendingIceRef.current.get(peerId) ?? [];
    pendingIceRef.current.delete(peerId);
    for (const candidate of queued) {
      try {
        await pc.addIceCandidate(candidate);
      } catch {
        // stale candidate
      }
    }
  }, []);

  const queueIce = useCallback((peerId: string, candidate: RTCIceCandidateInit) => {
    const list = pendingIceRef.current.get(peerId) ?? [];
    list.push(candidate);
    pendingIceRef.current.set(peerId, list);
  }, []);

  const closePeer = useCallback(
    (peerId: string) => {
      const pc = peersRef.current.get(peerId);
      if (pc) {
        pc.close();
        peersRef.current.delete(peerId);
      }
      pendingIceRef.current.delete(peerId);
      makingOfferRef.current.delete(peerId);
      removeRemote(peerId);
    },
    [removeRemote],
  );

  const createPeer = useCallback(
    (peerId: string, peerName: string) => {
      const existing = peersRef.current.get(peerId);
      if (existing && existing.connectionState !== "closed" && existing.connectionState !== "failed") {
        return existing;
      }
      if (existing) {
        existing.close();
        peersRef.current.delete(peerId);
      }

      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
      peersRef.current.set(peerId, pc);

      const local = localStreamRef.current;
      if (local) {
        for (const track of local.getTracks()) {
          pc.addTrack(track, local);
        }
      }

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          void sendSignal(peerId, "ice", event.candidate.toJSON());
        }
      };

      pc.ontrack = (event) => {
        let stream = event.streams[0];
        if (!stream) {
          stream = new MediaStream([event.track]);
        } else if (!stream.getTracks().includes(event.track)) {
          stream.addTrack(event.track);
        }
        upsertRemote(peerId, stream, peerName);
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "connected") {
          setStatusHint("");
        }
        if (pc.connectionState === "failed") {
          setStatusHint("Connection stalled — retrying…");
          closePeer(peerId);
        }
        if (pc.connectionState === "closed") {
          peersRef.current.delete(peerId);
          removeRemote(peerId);
        }
      };

      return pc;
    },
    [closePeer, removeRemote, sendSignal, upsertRemote],
  );

  const connectToPeer = useCallback(
    async (peerId: string, peerName: string) => {
      // Lexicographically smaller id creates the offer (avoids glare)
      if (userId >= peerId) return;

      const pc = createPeer(peerId, peerName);
      if (makingOfferRef.current.has(peerId)) return;
      if (pc.signalingState !== "stable") return;
      if (pc.connectionState === "connected" || pc.connectionState === "connecting") return;

      makingOfferRef.current.add(peerId);
      try {
        const offer = await pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true });
        if (pc.signalingState !== "stable") return;
        await pc.setLocalDescription(offer);
        await sendSignal(peerId, "offer", pc.localDescription);
      } catch {
        // will retry next tick
      } finally {
        makingOfferRef.current.delete(peerId);
      }
    },
    [createPeer, sendSignal, userId],
  );

  const handleSignal = useCallback(
    async (signal: RtcSignal, nameById: Map<string, string>) => {
      const peerId = signal.from;
      const peerName = nameById.get(peerId) ?? "Participant";

      if (signal.type === "offer") {
        const pc = createPeer(peerId, peerName);
        const offer = signal.payload as RTCSessionDescriptionInit;

        // Glare: if we also have a local offer and we lose (our id is larger), roll back
        if (pc.signalingState !== "stable") {
          if (userId > peerId) {
            try {
              await pc.setLocalDescription({ type: "rollback" });
            } catch {
              closePeer(peerId);
              createPeer(peerId, peerName);
            }
          } else {
            return true; // we are the offerer — ignore their offer
          }
        }

        const ready = peersRef.current.get(peerId) ?? createPeer(peerId, peerName);
        await ready.setRemoteDescription(offer);
        await flushIce(peerId, ready);
        const answer = await ready.createAnswer();
        await ready.setLocalDescription(answer);
        await sendSignal(peerId, "answer", ready.localDescription);
        return true;
      }

      if (signal.type === "answer") {
        const pc = peersRef.current.get(peerId);
        if (!pc) return false;
        if (pc.signalingState !== "have-local-offer") return false;
        await pc.setRemoteDescription(signal.payload as RTCSessionDescriptionInit);
        await flushIce(peerId, pc);
        return true;
      }

      if (signal.type === "ice") {
        const candidate = signal.payload as RTCIceCandidateInit;
        const pc = peersRef.current.get(peerId) ?? createPeer(peerId, peerName);
        if (!pc.remoteDescription) {
          queueIce(peerId, candidate);
          return true;
        }
        try {
          await pc.addIceCandidate(candidate);
        } catch {
          queueIce(peerId, candidate);
        }
        return true;
      }

      return false;
    },
    [closePeer, createPeer, flushIce, queueIce, sendSignal, userId],
  );

  async function replaceVideoTrack(track: MediaStreamTrack | null) {
    for (const pc of peersRef.current.values()) {
      const sender = pc.getSenders().find((s) => s.track?.kind === "video");
      if (sender) await sender.replaceTrack(track);
    }
  }

  const leaveCall = useCallback(async () => {
    for (const id of [...peersRef.current.keys()]) closePeer(id);
    screenTrackRef.current?.stop();
    screenTrackRef.current = null;
    cameraTrackRef.current?.stop();
    cameraTrackRef.current = null;
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    setRemotes([]);
    setJoined(false);
    setSharing(false);
    setStatusHint("");
    try {
      await api("/api/classes", { method: "POST", json: { action: "leave", code } });
    } catch {
      // ignore
    }
  }, [closePeer, code]);

  async function startMedia() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      });
      localStreamRef.current = stream;
      cameraTrackRef.current = stream.getVideoTracks()[0] ?? null;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      micOnRef.current = true;
      camOnRef.current = true;
      setJoined(true);
      setMicOn(true);
      setCamOn(true);
      setSharing(false);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not access camera/microphone. Allow permissions in the browser and try again.",
      );
    }
  }

  async function startScreenShare() {
    setError("");
    try {
      const display = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });
      const screenTrack = display.getVideoTracks()[0];
      if (!screenTrack) throw new Error("No screen track");
      screenTrackRef.current = screenTrack;

      const audioTracks = localStreamRef.current?.getAudioTracks() ?? [];
      const mixed = new MediaStream([screenTrack, ...audioTracks]);
      localStreamRef.current = mixed;
      if (localVideoRef.current) localVideoRef.current.srcObject = mixed;

      await replaceVideoTrack(screenTrack);
      setSharing(true);
      camOnRef.current = true;
      setCamOn(true);

      screenTrack.onended = () => {
        void stopScreenShare();
      };
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not share screen. Allow screen sharing in the browser.",
      );
    }
  }

  async function stopScreenShare() {
    screenTrackRef.current?.stop();
    screenTrackRef.current = null;

    let cam = cameraTrackRef.current;
    if (!cam || cam.readyState === "ended") {
      try {
        const fresh = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
          audio: false,
        });
        cam = fresh.getVideoTracks()[0] ?? null;
        cameraTrackRef.current = cam;
      } catch {
        cam = null;
      }
    }

    const audioTracks = localStreamRef.current?.getAudioTracks() ?? [];
    const tracks = [...(cam ? [cam] : []), ...audioTracks];
    const mixed = new MediaStream(tracks);
    localStreamRef.current = mixed;
    if (localVideoRef.current) localVideoRef.current.srcObject = mixed;
    await replaceVideoTrack(cam);
    setSharing(false);
    camOnRef.current = Boolean(cam);
    setCamOn(Boolean(cam));
  }

  function toggleMic() {
    const next = !micOnRef.current;
    micOnRef.current = next;
    localStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = next;
    });
    setMicOn(next);
  }

  function toggleCam() {
    if (sharing) return;
    const next = !camOnRef.current;
    camOnRef.current = next;
    localStreamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = next;
    });
    setCamOn(next);
  }

  useEffect(() => {
    if (!joined || disabled) return;

    let cancelled = false;

    async function tick() {
      try {
        await api("/api/classes", {
          method: "POST",
          json: {
            action: "presence",
            code,
            micEnabled: micOnRef.current,
            camEnabled: camOnRef.current,
          },
        });

        const data = await api<{
          participants: ClassParticipant[];
          signals: RtcSignal[];
          status: string;
        }>(`/api/classes?code=${encodeURIComponent(code)}&signalsFor=${encodeURIComponent(userId)}`);

        if (cancelled) return;
        if (data.status === "ended") {
          await leaveCall();
          return;
        }

        setParticipants(data.participants);
        const others = data.participants.filter((p) => p.userId !== userId);
        const nameById = new Map(data.participants.map((p) => [p.userId, p.displayName]));

        for (const p of others) {
          await connectToPeer(p.userId, p.displayName);
        }

        const alive = new Set(others.map((p) => p.userId));
        for (const peerId of [...peersRef.current.keys()]) {
          if (!alive.has(peerId)) closePeer(peerId);
        }

        const applied: string[] = [];
        for (const signal of data.signals) {
          try {
            const ok = await handleSignal(signal, nameById);
            if (ok !== false) applied.push(signal.id);
          } catch {
            // leave unacked so it can retry (offer/answer); always ack ICE to avoid flood
            if (signal.type === "ice") applied.push(signal.id);
          }
        }
        await ackSignals(applied);
      } catch {
        // transient
      }
    }

    void tick();
    const id = setInterval(() => void tick(), 700);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [
    joined,
    disabled,
    code,
    userId,
    connectToPeer,
    handleSignal,
    closePeer,
    leaveCall,
    ackSignals,
  ]);

  useEffect(() => {
    return () => {
      for (const id of [...peersRef.current.keys()]) {
        peersRef.current.get(id)?.close();
      }
      peersRef.current.clear();
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      void api("/api/classes", { method: "POST", json: { action: "leave", code } });
    };
  }, [code]);

  useEffect(() => {
    if (disabled && joined) void leaveCall();
  }, [disabled, joined, leaveCall]);

  const waitingNames = participants
    .filter((p) => p.userId !== userId)
    .map((p) => p.displayName)
    .join(", ");

  return (
    <div className="surface overflow-hidden rounded-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-soft)]">
            Live video & audio
          </p>
          <p className="text-sm text-[var(--ink-soft)]">
            {joined
              ? `${participants.length} in room · talk face-to-face`
              : "Turn on camera and mic to join the call"}
          </p>
          {statusHint && joined && (
            <p className="mt-1 text-xs font-semibold text-[var(--coral)]">{statusHint}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {!joined ? (
            <button
              type="button"
              className="btn btn-primary !py-2 !text-sm"
              onClick={startMedia}
              disabled={disabled}
            >
              Join with camera & mic
            </button>
          ) : (
            <>
              <button
                type="button"
                className={`btn !py-2 !text-sm ${micOn ? "btn-secondary" : "btn-primary"}`}
                onClick={toggleMic}
              >
                {micOn ? "Mute" : "Unmute"}
              </button>
              <button
                type="button"
                className={`btn !py-2 !text-sm ${camOn ? "btn-secondary" : "btn-primary"}`}
                onClick={toggleCam}
                disabled={sharing}
              >
                {camOn ? "Camera off" : "Camera on"}
              </button>
              <button
                type="button"
                className={`btn !py-2 !text-sm ${sharing ? "btn-primary" : "btn-sun"}`}
                onClick={() => void (sharing ? stopScreenShare() : startScreenShare())}
              >
                {sharing ? "Stop sharing" : "Share screen"}
              </button>
              <button
                type="button"
                className="btn btn-secondary !py-2 !text-sm"
                onClick={() => void leaveCall()}
              >
                Leave call
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <p className="px-4 py-2 text-sm font-semibold text-[var(--coral)]">{error}</p>
      )}

      <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#14352c]">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className={`h-full w-full object-cover ${camOn && joined ? "" : "opacity-0"}`}
          />
          {(!joined || !camOn) && (
            <div className="absolute inset-0 flex items-center justify-center text-white/90">
              <div className="text-center">
                <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-white/15 text-xl font-bold">
                  {displayName.slice(0, 1).toUpperCase()}
                </div>
                <p className="text-sm">{joined ? "Camera off" : "You"}</p>
              </div>
            </div>
          )}
          <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2 py-0.5 text-xs font-bold text-white">
            You ({role})
            {sharing ? " · sharing screen" : ""}
            {joined && !micOn ? " · muted" : ""}
          </span>
        </div>

        {remotes.map((r) => (
          <RemoteVideo key={r.userId} tile={r} />
        ))}

        {joined && remotes.length === 0 && (
          <div className="flex aspect-video items-center justify-center rounded-2xl border border-dashed border-[var(--line)] bg-white/50 p-4 text-center text-sm text-[var(--ink-soft)]">
            {waitingNames
              ? `Connecting to ${waitingNames}… Both must stay unmuted and allow camera.`
              : "Waiting for the other person to join with camera & mic…"}
          </div>
        )}
      </div>
    </div>
  );
}

function RemoteVideo({ tile }: { tile: RemoteTile }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.srcObject = tile.stream;
    el.muted = false;
    void el.play().catch(() => undefined);
  }, [tile.stream]);

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#14352c]">
      <video ref={ref} autoPlay playsInline className="h-full w-full object-cover" />
      <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2 py-0.5 text-xs font-bold text-white">
        {tile.displayName}
      </span>
    </div>
  );
}
