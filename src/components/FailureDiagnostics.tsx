import React from 'react';
import { QueuePacket } from '../types';
import { Network, Bus, AlertOctagon, Archive, ShieldCheck, HelpCircle, Activity, ArrowRight, Zap } from 'lucide-react';

interface FailureDiagnosticsProps {
  queue: QueuePacket[];
  partitionTriggered: boolean;
  onTriggerPartition: () => void;
  onClearQueue: () => void;
  onSendSimulationPacket: (priority: 'High' | 'Medium' | 'Low') => void;
}

export const FailureDiagnostics: React.FC<FailureDiagnosticsProps> = ({
  queue,
  partitionTriggered,
  onTriggerPartition,
  onClearQueue,
  onSendSimulationPacket,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="font-display font-semibold text-xl text-slate-800 flex items-center gap-2">
            <Network className="h-5 w-5 text-red-600" />
            High-Mobility Network Partition Diagnostics
          </h3>
          <p className="text-slate-500 text-xs">
            Asynchronous store-and-forward queues protect budget Android transceivers from packet loss during high mobility network breaks.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onTriggerPartition}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm ${
              partitionTriggered
                ? 'bg-amber-600 hover:bg-amber-700 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <Bus className={`h-4 w-4 ${partitionTriggered ? 'animate-bounce' : ''}`} />
            {partitionTriggered ? 'De-partition (Nodes Return)' : 'SIMULATE NETWORK PARTITION'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SCENARIO BLOCK DESCRIPTON */}
        <div className="lg:col-span-1 space-y-4">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">The Operational Scenario</span>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-3 text-xs leading-relaxed">
            <p className="text-slate-700 font-medium">
              🚨 The Nairobi transport closing time partition:
            </p>
            <p className="text-slate-500 text-[11px]">
              During active hours, 10 stationary user nodes located in market clusters forward packets cleanly over BLE. At closing time, active relay nodes board commuter buses (e.g., Lang`ata bus, CBD shuttle).
            </p>
            <div className="p-2.5 bg-amber-50 rounded-lg text-amber-900 border border-amber-200 text-[10.5px]">
              <strong>The Failure Loop:</strong> When relays depart, the topology instantly fragments, causing normal real-time packets to terminate mid-route.
            </div>
          </div>

          <div className="p-4 bg-slate-900 text-slate-100 rounded-xl space-y-2 border border-slate-950 font-sans text-xs">
            <span className="text-amber-400 font-bold block uppercase font-mono text-[10px] flex items-center gap-1">
              <Zap className="h-3.5 w-3.5" />
              Store-and-Forward Solution
            </span>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              BureTalk operates as a <strong className="text-white">Delay-Tolerant Network (DTN)</strong>. Packets are not discarded when routing paths break. They are securely cached on the physical flash memory of stationary nodes and auto-flushed the second a valid neighbor returns.
            </p>
          </div>
        </div>

        {/* INTERACTIVE STAGING PROTOCOL QUEUE */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">Active Memory Priority Queue ({queue.length})</span>
            {queue.length > 0 && (
              <button
                onClick={onClearQueue}
                className="text-[10px] font-mono text-red-600 hover:underline"
              >
                Clear Simulated Queue
              </button>
            )}
          </div>

          <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onSendSimulationPacket('High')}
                disabled={!partitionTriggered}
                className="px-3 py-1.5 bg-red-50 text-red-800 hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-[10px] font-mono font-bold border border-red-200"
              >
                + Inject High Priority Packet
              </button>
              <button
                onClick={() => onSendSimulationPacket('Medium')}
                disabled={!partitionTriggered}
                className="px-3 py-1.5 bg-blue-50 text-blue-800 hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-[10px] font-mono font-bold border border-blue-200"
              >
                + Inject Medium Priority Packet
              </button>
              <button
                onClick={() => onSendSimulationPacket('Low')}
                disabled={!partitionTriggered}
                className="px-3 py-1.5 bg-slate-200 text-slate-700 hover:bg-slate-300 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-[10px] font-mono font-bold border border-slate-300"
              >
                + Inject Low Priority Packet
              </button>
            </div>

            {partitionTriggered ? (
              <div className="p-3 bg-amber-50 border border-amber-250 rounded-lg text-xs text-amber-800 leading-snug flex items-center gap-2">
                <AlertOctagon className="h-5 w-5 text-amber-600 flex-shrink-0" />
                <div>
                  <strong>Partition simulation is active.</strong> Send a packet above to observe asynchronous queuing. These packets will be stored securely on nodes and auto-flung once you click <strong>De-partition</strong>.
                </div>
              </div>
            ) : (
              <div className="p-3 bg-emerald-50 border border-emerald-250 rounded-lg text-xs text-emerald-800 leading-snug flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                <div>
                  <strong>Topology connected.</strong> Asynchronous DTN buffers are bypassed because real-time multi-hop loops are currently complete. Click <strong>Simulate Partition</strong> above to test delay-tolerant storage.
                </div>
              </div>
            )}

            {/* QUEUE DISPLAY CONTAINER */}
            <div className="bg-white border border-slate-200 rounded-lg max-h-[220px] overflow-y-auto divide-y divide-slate-100 shadow-inner">
              {queue.length === 0 ? (
                <div className="h-32 flex flex-col items-center justify-center p-4 text-center">
                  <Archive className="h-8 w-8 text-slate-300 mb-1" />
                  <span className="text-slate-400 font-mono text-[10.5px]">Asynchronous priority queue is empty.</span>
                  <span className="text-slate-400 text-[9px] mt-0.5">Activate a partition to cache delay-tolerant messages.</span>
                </div>
              ) : (
                queue.map((item, index) => (
                  <div key={item.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50 transition">
                    <div className="space-y-1 max-w-[70%]">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`px-1.5 py-0.5 text-[9px] font-mono rounded font-bold uppercase ${
                          item.priority === 'High' ? 'bg-red-100 text-red-800' :
                          item.priority === 'Medium' ? 'bg-blue-100 text-blue-800' :
                          'bg-slate-200 text-slate-700'
                        }`}>
                          {item.priority} Pri
                        </span>
                        <span className="text-[10px] font-mono text-slate-600 font-bold">
                          Dest: {item.destinationNodeId.toUpperCase()}
                        </span>
                        <span className="text-[9px] text-slate-400">
                          Expires: {Math.max(0, Math.round((item.expiryTime - Date.now()) / 1000))}s
                        </span>
                      </div>
                      <div className="font-mono text-[9px] text-slate-450 truncate">
                        SHA256 Payload Hash: <code className="bg-slate-100 px-1 rounded text-emerald-600">{item.binaryPayload.senderIdentityHash.substring(0, 16)}...</code>
                      </div>
                    </div>

                    <div className="flex items-center text-[10px] text-amber-600 gap-1 font-semibold animate-pulse">
                      <Activity className="h-3.5 w-3.5" />
                      Queued Store & Forward
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* TROUBLESHOOTING CHECKLIST */}
      <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-3">
        <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
          <HelpCircle className="h-4 w-4 text-emerald-600" />
          Systems Diagnostic Matrix: High-Mobility Partition Resilience
        </span>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[11px] text-slate-500">
          <div className="p-2.5 bg-white rounded border border-slate-150">
            <span className="font-bold text-slate-700 block mb-1">1. BROKEN ROUTE COMPOSITIONS</span>
            <p>During topology fragmentation, Scout suspends link calculations immediately. Guardian handles E2EE keys while Hunter caches packets directly locally.</p>
          </div>
          <div className="p-2.5 bg-white rounded border border-slate-150">
            <span className="font-bold text-slate-700 block mb-1">2. ASYNCHRONOUS SPOOLING</span>
            <p>Priority packets are index-checked by TTL parameters. High priority payloads automatically step to the front of transceiving priority buffers.</p>
          </div>
          <div className="p-2.5 bg-white rounded border border-slate-150">
            <span className="font-bold text-slate-700 block mb-1">3. RE-ROUTING DISCHARGE</span>
            <p>Once a bus returns or stationary devices close within 30-100m, the Scout handshakes, verifies destination credentials, and automatically discharges queues.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
