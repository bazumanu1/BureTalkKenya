import React, { useState } from 'react';
import { AgentState, P2PNode } from '../types';
import { Shield, Eye, Compass, Coins, Target, Terminal, Power, RotateCcw, Lock, AlertOctagon, Sparkles } from 'lucide-react';

interface AgentControlProps {
  agentState: AgentState;
  selectedSender: string | null;
  selectedReceiver: string | null;
  nodes: P2PNode[];
  onTriggerKillSwitch: () => void;
  onRotateKeys: () => void;
  onToggleKenyaDP: () => void;
  onToggleHumanPause: () => void;
  onSetRateLimit: (ms: number) => void;
  onExecuteScan: () => void;
}

export const AgentControl: React.FC<AgentControlProps> = ({
  agentState,
  selectedSender,
  selectedReceiver,
  nodes,
  onTriggerKillSwitch,
  onRotateKeys,
  onToggleKenyaDP,
  onToggleHumanPause,
  onSetRateLimit,
  onExecuteScan,
}) => {
  const [killInput, setKillInput] = useState('');
  const [killError, setKillError] = useState('');

  const handleKillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (killInput.trim() === '*#700#_BURE') {
      onTriggerKillSwitch();
      setKillInput('');
      setKillError('');
    } else {
      setKillError('Invalid cryptographic override sequence.');
    }
  };

  // Find active gateway warnings
  const senderNode = nodes.find(n => n.id === selectedSender);
  const receiverNode = nodes.find(n => n.id === selectedReceiver);
  const activeCarrierBridges = nodes.filter(n => n.isOnline && n.carrierBridge && n.carrierBridge !== 'None');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* SCOUT AGENT CARD */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="px-2.5 py-1 bg-amber-50 text-amber-800 text-[10px] font-mono font-bold tracking-wider rounded-md border border-amber-200 uppercase">
              Ruleset: RANK
            </span>
            <Compass className={`h-5 w-5 ${agentState.scout.scanning ? 'text-amber-500 animate-spin' : 'text-slate-400'}`} />
          </div>

          <h4 className="font-display font-bold text-lg text-slate-800 flex items-center gap-2">
            1. The Scout Agent
            <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 rounded text-slate-500 font-normal">Topology</span>
          </h4>
          <p className="text-slate-500 text-xs mt-1 leading-relaxed">
            Periodically scans local RF hardware (Wi-Fi/Bluetooth) to keep track of accessible peers. Strictly zero database inspection access. Rate-limited to conserve battery.
          </p>

          {/* Active status */}
          <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Radio Scanning:</span>
              <span className={`font-semibold ${agentState.scout.killSwitchActive ? 'text-red-600' : 'text-emerald-600'}`}>
                {agentState.scout.killSwitchActive ? '⚠️ SEVERED (Kill Switch)' : agentState.scout.scanning ? 'ACTIVE (Scanning...)' : 'IDLE'}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-500 text-[10px]">Duty-Cycle Limit:</span>
              <span className="text-slate-700 font-medium">Interval: {agentState.scout.rateLimitIntervalMs}ms</span>
            </div>

            <div className="flex gap-1 mt-2">
              <button
                onClick={() => onSetRateLimit(2000)}
                className={`flex-1 py-1 text-[10px] rounded font-mono border transition ${
                  agentState.scout.rateLimitIntervalMs === 2000 ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-white text-slate-500 border-slate-200'
                }`}
              >
                Normal (2s)
              </button>
              <button
                onClick={() => onSetRateLimit(5000)}
                className={`flex-1 py-1 text-[10px] rounded font-mono border transition ${
                  agentState.scout.rateLimitIntervalMs === 5000 ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-white text-slate-500 border-slate-200'
                }`}
              >
                Safe (5s)
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 space-y-4">
          {/* Scout Scanning triggers */}
          <button
            onClick={onExecuteScan}
            disabled={agentState.scout.killSwitchActive}
            className="w-full flex items-center justify-center gap-2 py-2 bg-slate-900 text-slate-100 hover:bg-slate-800 rounded-xl text-xs font-medium transition disabled:bg-slate-100 disabled:text-slate-400"
          >
            <Terminal className="h-3.5 w-3.5" />
            Force Background Discovery Scan
          </button>

          {/* Scout Radio Kill-switch block */}
          <form onSubmit={handleKillSubmit} className="space-y-1.5">
            <label className="block text-[10px] font-mono text-slate-500 uppercase">Emergency Radio Kill-Switch Sequence</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter Sequence Code..."
                value={killInput}
                onChange={(e) => setKillInput(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-800 focus:outline-none focus:border-amber-400 transition"
              />
              <button
                type="submit"
                className="px-3 bg-red-600 hover:bg-red-700 text-white font-mono text-xs font-bold rounded-lg transition flex items-center gap-1"
                title="Deactivate hardware discoverability immediately"
              >
                <Power className="h-3 w-3" />
                EXEC
              </button>
            </div>
            {killError && <p className="text-[10px] text-red-600 font-mono">{killError}</p>}
            {agentState.scout.killSwitchActive ? (
              <div className="p-2.5 bg-red-50 text-red-700 border border-red-200 rounded-xl text-[10px] leading-snug">
                <span className="font-bold block uppercase flex items-center gap-1 text-red-800">
                  <AlertOctagon className="h-3 w-3 animate-pulse" />
                  HARD SEVER INITIATED
                </span>
                Radio transceivers disconnected. Core status is invisible to neighboring phones. Submit <code className="bg-red-100 px-1 py-0.5 rounded font-bold font-mono text-[9px]">*#700#_BURE</code> again to re-arm.
              </div>
            ) : (
              <p className="text-[9px] text-slate-400 leading-snug">
                Entering code <span className="font-mono font-bold text-slate-600 bg-slate-100 px-1 rounded">*#700#_BURE</span> triggers the hard kill-switch sequence, severing radio discoverability completely.
              </p>
            )}
          </form>
        </div>
      </div>

      {/* GUARDIAN AGENT CARD */}
      <div className="bg-white rounded-2xl border border-slate-250 shadow-sm p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 text-[10px] font-mono font-bold tracking-wider rounded-md border border-emerald-200 uppercase">
              Ruleset: TRAIL
            </span>
            <Shield className="h-5 w-5 text-emerald-600 animate-pulse" />
          </div>

          <h4 className="font-display font-bold text-lg text-slate-800 flex items-center gap-2">
            2. The Guardian Agent
            <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 rounded text-slate-500 font-normal">Privacy</span>
          </h4>
          <p className="text-slate-500 text-xs mt-1 leading-relaxed">
            Secures data transits. Prevents local database caches from storing unencrypted raw text payloads. Purges transient routing header traces immediately on handoff.
          </p>

          <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 flex items-center gap-1">
                Zero-Cache Buffer:
              </span>
              <span className="font-mono bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded text-[10px] font-bold">
                SECURED & FLUSHED
              </span>
            </div>

            {/* Kenya Data Protection Check */}
            <div className="flex items-start gap-2 pt-1">
              <input
                type="checkbox"
                id="kenyaDp"
                checked={agentState.guardian.complianceKenyaDP}
                onChange={onToggleKenyaDP}
                className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <label htmlFor="kenyaDp" className="text-[10px] text-slate-600 leading-snug cursor-pointer">
                <strong>Kenya Data Protection Compliance</strong>
                <span className="block text-slate-400 text-[9px]">Enforce localized metadata sovereignty rules. Purge routing coordinates.</span>
              </label>
            </div>

            {/* Active Key Display */}
            <div className="pt-2 border-t border-slate-200">
              <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                <span>ACTIVE TRANSIENT E2EE KEY</span>
                <span>ROTATION #{agentState.guardian.keyRotationCounter}</span>
              </div>
              <div className="mt-1 bg-slate-900 rounded p-1.5 text-[10px] text-emerald-400 font-mono break-all leading-tight">
                {agentState.guardian.activePublicKey}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 space-y-4">
          {/* Guardian options */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600">Human Safety Pause Requirement</span>
            <button
              onClick={onToggleHumanPause}
              className={`px-2 py-1 text-[10px] font-mono rounded border transition-all ${
                agentState.guardian.humanPauseActive
                  ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold'
                  : 'bg-emerald-100 text-emerald-900 border-emerald-300'
              }`}
            >
              {agentState.guardian.humanPauseActive ? 'ENABLED (Strict)' : 'DISABLED (Caution)'}
            </button>
          </div>

          <button
            onClick={onRotateKeys}
            className="w-full flex items-center justify-center gap-2 py-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl text-xs font-medium transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Manually Force E2EE Key Rotation
          </button>
        </div>
      </div>

      {/* HUNTER AGENT CARD */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="px-2.5 py-1 bg-blue-50 text-blue-800 text-[10px] font-mono font-bold tracking-wider rounded-md border border-blue-200 uppercase">
              Ruleset: HUNT
            </span>
            <Coins className={`h-5 w-5 ${agentState.hunter.commercialHaltTriggered ? 'text-red-500 animate-bounce' : 'text-blue-500 animate-pulse'}`} />
          </div>

          <h4 className="font-display font-bold text-lg text-slate-800 flex items-center gap-2">
            3. The Hunter Agent
            <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 rounded text-slate-500 font-normal">Cost Filter</span>
          </h4>
          <p className="text-slate-500 text-xs mt-1 leading-relaxed">
            Maintains cost-free routing calculations. Immediately alerts and halts standard mesh propagation if it attempts to bridge onto a telecom link that incurs billing.
          </p>

          <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Commercial Bridge Status:</span>
              <span className={`font-semibold text-[10px] px-1.5 py-0.5 rounded ${
                activeCarrierBridges.length > 0 ? 'bg-red-100 text-red-800 font-bold' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {activeCarrierBridges.length > 0 ? `${activeCarrierBridges.length} Detected Commercial Bridges` : 'NO COMMERCIAL LINKS'}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-500 text-[10px]">Security Hash Check:</span>
              <span className="text-slate-600">AUTOMATIC_ON_DEST</span>
            </div>

            {agentState.hunter.commercialHaltTriggered && (
              <div className="p-2 bg-red-50 text-red-700 border border-red-150 rounded-lg text-[10px] leading-tight flex items-start gap-1.5">
                <AlertOctagon className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold uppercase text-red-800 block">TARIFF THREAT PREVENTED</span>
                  Hunted routing path attempted to hop through a commercial billing gateway ({activeCarrierBridges.map(b => b.id.substring(0, 3).toUpperCase()).join(', ')}). Execution halted.
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 space-y-3 font-mono text-[10px]">
          <div className="bg-slate-900 rounded p-3 text-slate-300 space-y-1 block">
            <span className="text-blue-400 font-bold block">PATH ENGINE SIMULATOR:</span>
            {senderNode && receiverNode ? (
              <div className="space-y-1">
                <div className="text-[9px]">SND: {senderNode.name} ➡️ REC: {receiverNode.name}</div>
                {agentState.hunter.pathsCalculated.length > 0 ? (
                  <div className="text-emerald-400 mt-1">
                    Route: {agentState.hunter.pathsCalculated[0].join(' ➡️ ')}
                  </div>
                ) : (
                  <div className="text-amber-400 mt-1">No continuous P2P link. Asynchronous hop queue standby active.</div>
                )}
              </div>
            ) : (
              <span className="text-slate-500">Select Sender & Receiver on Network Map above to display path routing logs.</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
