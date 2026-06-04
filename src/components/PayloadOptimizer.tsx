import React, { useState, useEffect } from 'react';
import { BinaryPayload } from '../types';
import { Database, Binary, Info, HelpCircle, HardDriveDownload, AlertCircle, FileDigit } from 'lucide-react';

interface PayloadOptimizerProps {
  inputMessage: string;
  onChangeMessage: (msg: string) => void;
  senderHash: string;
  receiverHash: string;
}

export const PayloadOptimizer: React.FC<PayloadOptimizerProps> = ({
  inputMessage,
  onChangeMessage,
  senderHash,
  receiverHash,
}) => {
  const [nonce, setNonce] = useState(1024);
  const [ttl, setTtl] = useState(8);
  const [serializedHex, setSerializedHex] = useState('');
  const [totalBytes, setTotalBytes] = useState(0);

  // Helper to generate fake hex bytes representing encrypted payload
  const stringToHex = (str: string) => {
    let hex = '';
    for (let i = 0; i < str.length; i++) {
      hex += str.charCodeAt(i).toString(16).padStart(2, '0');
    }
    return hex;
  };

  useEffect(() => {
    // Pure binary package serialization format layout:
    // 1. Sender Identity Hash: 32 bytes (64 Hex characters)
    // 2. Message Nonce: 4 bytes (8 Hex characters representation of integer)
    // 3. Hop TTL Threshold: 1 byte (2 Hex characters)
    // 4. Encrypted Payload Data: length of message string in Hex bytes

    const senderPart = senderHash.substring(0, 64).padEnd(64, 'a');
    const noncePart = nonce.toString(16).padStart(8, '0');
    const ttlPart = ttl.toString(16).padStart(2, '0');
    
    // Encrypted text hex
    const textPart = stringToHex(inputMessage || 'BureTalk Secure Frame Packet');
    
    const combined = `${senderPart}${noncePart}${ttlPart}${textPart}`;
    setSerializedHex(combined);
    setTotalBytes(combined.length / 2);
  }, [inputMessage, nonce, ttl, senderHash]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div>
          <h3 className="font-display font-semibold text-xl text-slate-800 flex items-center gap-2">
            <Binary className="h-5 w-5 text-emerald-600" />
            Primitive Payload Schema Optimizer
          </h3>
          <p className="text-slate-500 text-xs text-slate-500">
            Enforcing strict Protocol Buffer serialization limits to fit within budget transceivers and standard BLE MTU parameters.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-1 bg-slate-100 text-slate-700 font-mono text-xs px-2.5 py-1 rounded-full font-bold">
          <Database className="h-3.5 w-3.5" />
          MTU Allocation: 244B
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* INPUT FORM CONTROLLING PRIMITIVE FIELDS */}
        <div className="space-y-4">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">1. STRIP OVERHEAD & EDIT FIELDS</span>
          
          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5 flex justify-between">
                <span>Message Payload Raw Text:</span>
                <span className="text-slate-400 font-mono text-[10px]">{inputMessage.length} Bytes</span>
              </label>
              <textarea
                value={inputMessage}
                onChange={(e) => onChangeMessage(e.target.value)}
                maxLength={100}
                placeholder="Enter text payload (e.g., meeting spot at Muthurwa transport stage)..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 transition h-20 resize-none font-sans"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Message Nonce:
                </label>
                <input
                  type="number"
                  value={nonce}
                  onChange={(e) => setNonce(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-mono text-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Hop TTL Threshold:
                </label>
                <input
                  type="number"
                  value={ttl}
                  min={1}
                  max={64}
                  onChange={(e) => setTtl(parseInt(e.target.value) || 1)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-mono text-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 text-xs text-emerald-800 space-y-1.5 leading-relaxed">
              <span className="font-semibold block text-[11px] text-emerald-950 flex items-center gap-1">
                <Info className="h-3.5 w-3.5 text-emerald-700" />
                No-Telemetry Mandate
              </span>
              <p className="text-slate-600 text-[10.5px]">
                Heavy headers, trackers, localized precision location arrays (lat/lon), and redundant markup structures are strictly scrubbed out. The message is reduced purely to the primitives declared above.
              </p>
            </div>
          </div>
        </div>

        {/* COMPACT SERIALIZED MEMORY PACKET (HEX) */}
        <div className="p-5 bg-slate-900 rounded-xl border border-slate-950 text-slate-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
              <span className="text-xs font-mono font-bold text-amber-500 uppercase flex items-center gap-1">
                <FileDigit className="h-4 w-4" />
                Raw Byte Pack Structure (BLE Friendly)
              </span>
              <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                totalBytes <= 244 ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'
              }`}>
                {totalBytes} Bytes / 244 max
              </span>
            </div>

            {/* Structure breakdowns */}
            <div className="space-y-2 mt-2 font-mono text-[10.5px] text-slate-300">
              <div className="flex items-start justify-between">
                <span className="text-slate-500 flex items-center gap-0.5">
                  <span className="h-2 w-2 rounded-full bg-blue-500 inline-block mr-1" />
                  Sender ID Hash [32B]:
                </span>
                <span className="text-blue-300 break-all truncate max-w-[200px]" title={senderHash}>
                  {senderHash.substring(0, 32)}...
                </span>
              </div>

              <div className="flex items-start justify-between">
                <span className="text-slate-500 flex items-center gap-0.5">
                  <span className="h-2 w-2 rounded-full bg-purple-500 inline-block mr-1" />
                  Message Nonce [4B]:
                </span>
                <span className="text-purple-300">
                  0x{nonce.toString(16).padStart(8, '0')} (dec: {nonce})
                </span>
              </div>

              <div className="flex items-start justify-between">
                <span className="text-slate-500 flex items-center gap-0.5">
                  <span className="h-2 w-2 rounded-full bg-yellow-500 inline-block mr-1" />
                  Hop TTL Limits [1B]:
                </span>
                <span className="text-yellow-300 font-bold">
                  0x{ttl.toString(16).padStart(2, '0')} (ttl: {ttl})
                </span>
              </div>

              <div className="flex items-start justify-between pb-2 border-b border-slate-800">
                <span className="text-slate-500 flex items-center gap-0.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block mr-1" />
                  Encrypted Payload [Var]:
                </span>
                <span className="text-emerald-300 text-[10px] truncate max-w-[200px]">
                  {stringToHex(inputMessage || 'BureTalk Secure Frame Packet')}
                </span>
              </div>
            </div>

            {/* RAW PACKET DISCHARGE PREVIEW */}
            <div className="mt-4">
              <label className="block text-[10px] uppercase font-mono text-slate-500 tracking-wider mb-1">
                COMBINED BINARY FRAME DATA (RAW HEX CHARACTERS)
              </label>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[9.5px] text-amber-400 font-mono break-all leading-tight max-h-24 overflow-y-auto cursor-all">
                {serializedHex}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-400 leading-snug">
            {totalBytes <= 244 ? (
              <span className="text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
                ✔️ OPTIMIZED AT MAXIMUM TRANSCEIVING SPEED
              </span>
            ) : (
              <span className="text-red-400 font-bold flex items-center gap-1 text-[11px]">
                ⚠️ WARNING: BLE PAYLOAD FRAGMENTATION LIMIT SURPASSED
              </span>
            )}
            This payload layout fits within standard BLE MTU limits without requiring secondary frame fragmentation cycles.
          </div>
        </div>
      </div>
    </div>
  );
};
