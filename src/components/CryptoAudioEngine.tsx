import React, { useState } from 'react';
import { RefreshCw, Play, Volume2, ShieldCheck, Key, Zap, CheckCircle, HelpCircle } from 'lucide-react';

interface CryptoAudioEngineProps {
  onRotateKeys: () => void;
  activePublicKey: string;
}

export const CryptoAudioEngine: React.FC<CryptoAudioEngineProps> = ({
  onRotateKeys,
  activePublicKey,
}) => {
  const [initMode, setInitMode] = useState<'QR_PAIRING' | 'BLE_PROXIMITY'>('QR_PAIRING');
  const [isInitializing, setIsInitializing] = useState(false);
  const [initSuccess, setInitSuccess] = useState(true);
  const [prekeyBundle, setPrekeyBundle] = useState({
    identityKey: 'IK_BureTalk_e8910ea0925ffc5',
    signedPreKey: 'SPK_BurnerMesh_e74bb7c10bdf05',
    oneTimePreKey: 'OPK_Ephemeral_3901a88dfb008d3',
  });

  // Voice simulator states
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBytesRaw, setRecordedBytesRaw] = useState(0);
  const [compressedBytesOpus, setCompressedBytesOpus] = useState(0);
  const [compressionRatio, setCompressionRatio] = useState(0);
  const [audioIntendedBitrate, setAudioIntendedBitrate] = useState(4.8); // 4.8 kbps
  const [playedAudio, setPlayedAudio] = useState(false);

  // Double Ratchet values representation
  const [ratchetState, setRatchetState] = useState({
    dH_ActivePublicKey: 'DH_PUB_KIBERA_1df89abcf239010aa',
    dH_ActivePrivateKey: 'DH_PRIV_KIBERA_77ff39dc981efcac8',
    sendingChainKey: 'CK_SEND_998a12d3beef490a0ff',
    receivingChainKey: 'CK_RECV_447c10a3de0ff091ea2',
    currentN: 14,
  });

  const handleInitX3DH = () => {
    setIsInitializing(true);
    setTimeout(() => {
      setIsInitializing(false);
      setInitSuccess(true);
      // Generate new mock pre-key bundle values
      const randomHex = () => Math.floor(Math.random() * 1e16).toString(16);
      setPrekeyBundle({
        identityKey: `IK_BureTalk_${randomHex()}`,
        signedPreKey: `SPK_BurnerMesh_${randomHex()}`,
        oneTimePreKey: `OPK_Ephemeral_${randomHex()}`,
      });
      // Increment ratchet step randomly
      setRatchetState(prev => ({
        ...prev,
        dH_ActivePublicKey: `DH_PUB_${randomHex()}`,
        sendingChainKey: `CK_SEND_${randomHex()}`,
        currentN: prev.currentN + 1,
      }));
    }, 1200);
  };

  const handleSimulateRecording = () => {
    setIsRecording(true);
    setPlayedAudio(false);
    let seconds = 0;
    const interval = setInterval(() => {
      seconds += 1;
      // Standard raw audio 8kHz mono 16bit PCM is about 128 kbps (16000 bytes per second)
      const rawBytes = seconds * 16000;
      // At 4.8 kbps compressed voice, it's 600 bytes per second
      const compBytes = Math.round(seconds * (audioIntendedBitrate * 1000 / 8));
      
      setRecordedBytesRaw(rawBytes);
      setCompressedBytesOpus(compBytes);
      setCompressionRatio(parseFloat((100 - (compBytes / rawBytes) * 100).toFixed(1)));

      if (seconds >= 4) {
        clearInterval(interval);
        setIsRecording(false);
      }
    }, 400);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-8">
      <div>
        <h3 className="font-display font-semibold text-xl text-slate-800 flex items-center gap-2">
          <Key className="h-5 w-5 text-emerald-600" />
          Offline Cryptographic & Audio Compaction Engine
        </h3>
        <p className="text-slate-500 text-xs">
          Direct hardware handshakes bypass centralized Certificate Authorities (CAs) using locally negotiated zero-PKI credentials.
        </p>
      </div>

      {/* Explicit Chain of Thought section delimiter as requested */}
      <div className="p-4 bg-slate-900 text-slate-100 rounded-xl space-y-3 border border-slate-950">
        <div className="text-xs font-mono font-bold text-amber-500 uppercase flex items-center gap-1">
          <Zap className="h-4 w-4 animate-pulse" />
          ### SECURE DECEN_COMMUNICATIONS ARCHITECTURE STACK: CHAIN-OF-THOUGHT ###
        </div>
        <div className="text-[11px] prose prose-invert font-sans text-slate-300 space-y-2">
          <p>
            To guarantee bulletproof messaging without real-time servers, BureTalk structures its secure cryptographic session using:
          </p>
          <ul className="list-disc list-inside space-y-1 text-slate-400 pl-1">
            <li>
              <strong className="text-white">X3DH Handshake Initiation:</strong> Nodes cross-publish static identity keys (<code className="text-emerald-400 bg-slate-950 px-1 py-0.5 rounded text-[10px]">IK</code>), signed prekeys (<code className="text-emerald-400 bg-slate-950 px-1 py-0.5 rounded text-[10px]">SPK</code>), and one-time prekeys (<code className="text-emerald-400 bg-slate-950 px-1 py-0.5 rounded text-[10px]">OPK</code>) via immediate local BLE or dynamic physical QR pairing.
            </li>
            <li>
              <strong className="text-white">Asynchronous Double Ratchet:</strong> Updates encryption keys on every single transmission frame. Forward Secrecy is perfectly maintained when nodes relay transit frames without accessing decrypted buffers.
            </li>
            <li>
              <strong className="text-white">Opus & Lyra Codec Limits:</strong> High-compression codecs down-sample raw human microphone input to 3.2 kbps - 6.0 kbps. Intelligible speech frames fit completely into tightly bounded BLE MTU packets (typically 244 bytes).
            </li>
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* X3DH PAIRING SECTION */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-4">
          <h4 className="font-display font-semibold text-sm text-slate-800 flex items-center justify-between">
            <span>Offline X3DH Key Exchange</span>
            <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono">Zero-PKI</span>
          </h4>

          <div className="space-y-3">
            <div className="text-xs">
              <span className="text-slate-500 block">Initial Handshake Mechanism:</span>
              <div className="flex gap-2 mt-1">
                <button
                  onClick={() => setInitMode('QR_PAIRING')}
                  className={`flex-1 py-1.5 text-xs rounded border font-medium transition ${
                    initMode === 'QR_PAIRING' ? 'bg-white text-slate-800 border-slate-300 shadow-sm' : 'bg-slate-100/50 text-slate-500 border-transparent'
                  }`}
                >
                  QR Code Pairing (Secure)
                </button>
                <button
                  onClick={() => setInitMode('BLE_PROXIMITY')}
                  className={`flex-1 py-1.5 text-xs rounded border font-medium transition ${
                    initMode === 'BLE_PROXIMITY' ? 'bg-white text-slate-800 border-slate-300 shadow-sm' : 'bg-slate-100/50 text-slate-500 border-transparent'
                  }`}
                >
                  BLE Instant Proximity
                </button>
              </div>
            </div>

            {/* Cryptographic Key display */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Asynchronous PreKey Handshake Bundle</span>
              <div className="space-y-1 font-mono text-[10px]">
                <div className="flex justify-between p-1 bg-white border border-slate-150 rounded">
                  <span className="text-slate-400">Identity Key (IK):</span>
                  <span className="text-slate-700 truncate max-w-[180px] font-semibold">{prekeyBundle.identityKey}</span>
                </div>
                <div className="flex justify-between p-1 bg-white border border-slate-150 rounded">
                  <span className="text-slate-400">Signed PreKey (SPK):</span>
                  <span className="text-slate-700 truncate max-w-[180px] font-semibold">{prekeyBundle.signedPreKey}</span>
                </div>
                <div className="flex justify-between p-1 bg-white border border-slate-150 rounded">
                  <span className="text-slate-400">One-Time PreKey (OPK):</span>
                  <span className="text-slate-700 truncate max-w-[180px] font-semibold">{prekeyBundle.oneTimePreKey}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleInitX3DH}
              disabled={isInitializing}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg transition-all shadow flex items-center justify-center gap-1.5"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isInitializing ? 'animate-spin' : ''}`} />
              {isInitializing ? 'Negotiating X3DH Bundle...' : 'Trigger Peer X3DH Mutual Exchange'}
            </button>

            {initSuccess && (
              <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-lg text-xs leading-relaxed border border-emerald-100 flex gap-1.5 items-start">
                <CheckCircle className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong>Session Keys Active.</strong> Peer-to-peer session keys established via direct mutual scalar multiplication of prekeys. No centralized tracking server was contacted.
                </div>
              </div>
            )}
          </div>
        </div>

        {/* DOUBLE RATCHET WORKFLOW PANEL */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-4">
          <h4 className="font-display font-semibold text-sm text-slate-800 flex items-center justify-between">
            <span>Symmetric / DH Double Ratchet</span>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-mono font-bold">FORWARD SECRECY</span>
          </h4>

          <div className="space-y-3 text-xs block">
            <div className="p-2.5 bg-slate-900 rounded-lg text-slate-200 space-y-1.5 font-mono text-[10px]">
              <span className="text-emerald-400 block font-bold text-[11px]">ACTIVE RATCHET KERNEL ENGINE:</span>
              
              <div className="flex justify-between border-b border-slate-800 pb-1">
                <span className="text-slate-500">DH Active PubKey:</span>
                <span className="text-slate-300 truncate max-w-[140px]">{ratchetState.dH_ActivePublicKey}</span>
              </div>
              
              <div className="flex justify-between border-b border-slate-800 pb-1">
                <span className="text-slate-500">DH Active PrivKey:</span>
                <span className="text-slate-300 truncate max-w-[140px]">{ratchetState.dH_ActivePrivateKey}</span>
              </div>

              <div className="flex justify-between border-b border-slate-800 pb-1">
                <span className="text-slate-500">Sending Chain Key:</span>
                <span className="text-slate-300 truncate max-w-[140px] text-emerald-500">{ratchetState.sendingChainKey}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500 font-bold">Step Count (N):</span>
                <span className="text-emerald-400 font-bold">{ratchetState.currentN}</span>
              </div>
            </div>

            <p className="text-slate-500 text-[10px] leading-relaxed">
              For every single speech segment or text packet sent, the key ratchet step shifts forward. If an intermediate transit node is compromised, it has absolute zero potential to decrypt previous archives.
            </p>

            <div className="p-3 bg-white border border-slate-200 rounded-lg text-[10.5px] text-slate-600 leading-snug">
              <span className="font-semibold text-slate-700 block mb-1">How Forward Secrecy Works on Mesh:</span>
              Even if a user's phone is physically captured (e.g. at transport stages), the Double Ratchet’s deleted session history prevents reconstruction of older message streams.
            </div>
          </div>
        </div>
      </div>

      {/* ULTRA-LOW BITRATE AUDIO CODEC SECTION */}
      <div className="bg-slate-50 border border-slate-250 p-5 rounded-xl space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-display font-semibold text-md text-slate-800 flex items-center gap-1.5">
            <Volume2 className="h-5 w-5 text-emerald-600" />
            Vocal Compaction Sandbox (Lyra / Opus Sim)
          </h4>
          <div className="text-xs">
            <span className="text-slate-500 mr-2">Target Compression Speed:</span>
            <select
              value={audioIntendedBitrate}
              onChange={(e) => {
                setAudioIntendedBitrate(parseFloat(e.target.value));
                setRecordedBytesRaw(0);
                setCompressedBytesOpus(0);
              }}
              className="bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-700"
            >
              <option value={3.2}>Lyra Elite (3.2 kbps)</option>
              <option value={4.8}>Opus Comp (4.8 kbps)</option>
              <option value={6.0}>Standard Voice (6.0 kbps)</option>
            </select>
          </div>
        </div>

        <p className="text-slate-500 text-xs leading-relaxed">
          Uncompressed audio cannot fit into low-overhead Bluetooth packets. Lyra or high-compression Opus processes 8kHz mono codecs directly on the phone processor before multi-hop transmission.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-4 flex flex-col justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">1. RECORD AUDIO INPUT</span>
              <p className="text-slate-600 text-xs">Simulate capturing a 4-second regional voice clip on a budget handset.</p>
            </div>
            <button
              onClick={handleSimulateRecording}
              disabled={isRecording}
              className={`w-full py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                isRecording
                  ? 'bg-red-50 text-red-600 border border-red-200 cursor-not-allowed animate-pulse'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              <div className={`h-2.5 w-2.5 rounded-full ${isRecording ? 'bg-red-600' : 'bg-white'}`} />
              {isRecording ? 'Capturing Audio Mic...' : 'Simulate Voice Recording (4s)'}
            </button>
          </div>

          <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-2 col-span-2">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">2. TRAFFIC COMPRESSION RATIO ANALYSIS</span>

            {recordedBytesRaw > 0 ? (
              <div className="space-y-3 font-mono text-xs">
                <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                  <div className="p-2 bg-slate-100 rounded">
                    <span className="text-slate-500 block">Raw Audio Size (Mono PCM):</span>
                    <strong className="text-slate-800 text-xs">{(recordedBytesRaw / 1024).toFixed(1)} KB</strong>
                  </div>
                  <div className="p-2 bg-emerald-50 text-emerald-800 rounded">
                    <span className="text-emerald-700 block font-semibold">Lyra/Opus Packet Bound Size:</span>
                    <strong className="text-emerald-900 text-xs">{(compressedBytesOpus / 1024).toFixed(2)} KB</strong>
                  </div>
                </div>

                <div className="relative pt-1">
                  <div className="flex mb-1 items-center justify-between text-[10px]">
                    <div>
                      <span className="text-[10px] font-semibold inline-block py-0.5 px-2.5 uppercase rounded-full bg-emerald-100 text-emerald-800">
                        Bandwidth Optimised
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-semibold inline-block text-emerald-600">
                        {compressionRatio}% Saved
                      </span>
                    </div>
                  </div>
                  <div className="overflow-hidden h-2 text-xs flex rounded bg-slate-200">
                    <div style={{ width: `${compressionRatio}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-emerald-500 transition-all duration-500"></div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] pt-1">
                  <span className="text-slate-500 flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Fits perfectly within standard BLE MTU packet (Payload: ~120 Bytes per slice)
                  </span>
                  <button
                    onClick={() => {
                      setPlayedAudio(true);
                      const audio = new Audio("data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAAA");
                      audio.play().catch(() => {});
                    }}
                    className={`px-2.5 py-1 text-[10px] font-sans font-semibold rounded transition flex items-center gap-1.5 ${
                      playedAudio ? 'bg-slate-200 text-slate-500' : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    <Play className="h-2.5 w-2.5" />
                    {playedAudio ? 'Click to Replay' : 'Listen Sim Audio'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-24 flex items-center justify-center text-slate-400 font-mono text-xs border border-dashed border-slate-200 rounded-lg">
                Pending voice audio stream injection ...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
