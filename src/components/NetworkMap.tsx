import React from 'react';
import { P2PNode, RadioMode } from '../types';
import { Signal, Radio, Battery, Wifi, AlertTriangle, ShieldCheck, Bus, HelpCircle } from 'lucide-react';

interface NetworkMapProps {
  nodes: P2PNode[];
  selectedSender: string | null;
  selectedReceiver: string | null;
  activePath: string[];
  partitionTriggered: boolean;
  radioMode: RadioMode;
  onSelectNode: (nodeId: string, role: 'sender' | 'receiver') => void;
  onToggleNodeOnline: (nodeId: string) => void;
  onToggleRelayState: (nodeId: string) => void;
  onToggleCarrierBridge: (nodeId: string) => void;
}

export const NetworkMap: React.FC<NetworkMapProps> = ({
  nodes,
  selectedSender,
  selectedReceiver,
  activePath,
  partitionTriggered,
  radioMode,
  onSelectNode,
  onToggleNodeOnline,
  onToggleRelayState,
  onToggleCarrierBridge,
}) => {
  // Compute distance between two nodes
  const getDistance = (n1: P2PNode, n2: P2PNode) => {
    return Math.sqrt(Math.pow(n1.location.x - n2.location.x, 2) + Math.pow(n1.location.y - n2.location.y, 2));
  };

  // Define connection thresholds based on radio mode in pixels
  const connectionThreshold = radioMode === 'WIFI_DIRECT' ? 120 : 80;

  // Compute active connection links
  const links: { source: P2PNode; target: P2PNode; distance: number; isValid: boolean }[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const n1 = nodes[i];
      const n2 = nodes[j];
      if (n1.isOnline && n2.isOnline) {
        const dist = getDistance(n1, n2);
        if (dist <= connectionThreshold) {
          // Both must support radio, or just standard links
          links.push({
            source: n1,
            target: n2,
            distance: Math.round(dist),
            isValid: true,
          });
        }
      }
    }
  }

  // Check if link is in computed path
  const isLinkInPath = (id1: string, id2: string) => {
    const idx1 = activePath.indexOf(id1);
    const idx2 = activePath.indexOf(id2);
    if (idx1 !== -1 && idx2 !== -1 && Math.abs(idx1 - idx2) === 1) {
      return true;
    }
    return false;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="font-display font-semibold text-xl text-slate-800 flex items-center gap-2">
            <Radio className="h-5 w-5 text-emerald-600 animate-pulse" />
            Direct Node Mesh Topology
          </h3>
          <p className="text-slate-500 text-xs">
            Simulation of direct hardware transceivers in Nairobi transport stages. Range: {radioMode === 'WIFI_DIRECT' ? '120px (Wi-Fi Direct high-thru)' : '80px (BLE Mesh low-power)'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full font-medium border border-emerald-100">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            {radioMode === 'WIFI_DIRECT' ? 'Wi-Fi Direct (100m Mode)' : 'BLE Mesh (Asynchronous)'}
          </div>
          {partitionTriggered && (
            <div className="flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-700 rounded-full font-medium border border-amber-200">
              <Bus className="h-3 w-3 animate-bounce" />
              Partition Active (Buses Departed)
            </div>
          )}
        </div>
      </div>

      {/* SVG Canvas Stage */}
      <div className="relative w-full aspect-video bg-slate-900 rounded-xl overflow-hidden shadow-inner border border-slate-950">
        {/* Network Connections SVG Layer */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
            </marker>
            <marker id="arrow-stale" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
            </marker>
            <linearGradient id="gradient-wifi" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="gradient-ble" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {/* Draw connection rings based on coverage limits */}
          {nodes.map(node => {
            if (!node.isOnline) return null;
            return (
              <circle
                key={`range-${node.id}`}
                cx={`${node.location.x}%`}
                cy={`${node.location.y}%`}
                r={radioMode === 'WIFI_DIRECT' ? '36' : '24'}
                fill={radioMode === 'WIFI_DIRECT' ? 'url(#gradient-wifi)' : 'url(#gradient-ble)'}
                className="transition-all duration-1000"
              />
            );
          })}

          {/* Background Links */}
          {links.map((link, idx) => {
            const inPath = isLinkInPath(link.source.id, link.target.id);
            return (
              <line
                key={`link-${idx}`}
                x1={`${link.source.location.x}%`}
                y1={`${link.source.location.y}%`}
                x2={`${link.target.location.x}%`}
                y2={`${link.target.location.y}%`}
                stroke={inPath ? '#10b981' : '#334155'}
                strokeWidth={inPath ? '3' : '1.5'}
                strokeDasharray={inPath ? '0' : '4 4'}
                className="transition-all duration-300"
              />
            );
          })}

          {/* Active Path Pulsing Wave */}
          {activePath.length > 1 &&
            activePath.map((nodeId, idx) => {
              if (idx === activePath.length - 1) return null;
              const nodeStart = nodes.find(n => n.id === nodeId);
              const nodeEnd = nodes.find(n => n.id === activePath[idx + 1]);
              if (!nodeStart || !nodeEnd) return null;
              return (
                <circle
                  key={`pulse-${idx}`}
                  r="6"
                  fill="#10b981"
                  className="animate-ping"
                  cx={`${(nodeStart.location.x + nodeEnd.location.x) / 2}%`}
                  cy={`${(nodeStart.location.y + nodeEnd.location.y) / 2}%`}
                />
              );
            })}
        </svg>

        {/* Node Elements Overlaid */}
        {nodes.map(node => {
          const isSender = selectedSender === node.id;
          const isReceiver = selectedReceiver === node.id;
          const partOfPath = activePath.includes(node.id);

          return (
            <div
              key={node.id}
              className="absolute group transition-all duration-1000 -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10"
              style={{ left: `${node.location.x}%`, top: `${node.location.y}%` }}
            >
              <div className="relative flex flex-col items-center">
                {/* Visual indicator for key states */}
                {isSender && (
                  <div className="absolute -top-7 px-2 py-0.5 bg-emerald-500 text-white text-[10px] font-bold rounded shadow animate-bounce">
                    SENDER
                  </div>
                )}
                {isReceiver && (
                  <div className="absolute -top-7 px-2 py-0.5 bg-blue-500 text-white text-[10px] font-bold rounded shadow animate-bounce">
                    RECIEVER
                  </div>
                )}

                {/* Node hardware shape */}
                <div
                  onClick={() => onSelectNode(node.id, 'sender')}
                  onDoubleClick={() => onSelectNode(node.id, 'receiver')}
                  className={`
                    w-11 h-11 rounded-xl flex items-center justify-center font-mono text-xs font-bold transition-all duration-300 shadow-md
                    ${!node.isOnline ? 'bg-slate-800 text-slate-500 border border-slate-700 border-dashed opacity-50' : ''}
                    ${node.isOnline && !isSender && !isReceiver && !partOfPath ? 'bg-slate-950 text-slate-300 border border-slate-700 hover:border-slate-500' : ''}
                    ${node.isOnline && partOfPath && !isSender && !isReceiver ? 'bg-emerald-950 text-emerald-400 border-2 border-emerald-500 animate-pulse' : ''}
                    ${isSender ? 'bg-emerald-500 text-slate-950 border-2 border-slate-100' : ''}
                    ${isReceiver ? 'bg-blue-500 text-slate-950 border-2 border-slate-100' : ''}
                  `}
                >
                  {node.carrierBridge && node.carrierBridge !== 'None' ? (
                    <div className="absolute -top-2 -right-2 px-1 py-0.5 bg-red-600 text-white text-[8px] font-bold rounded flex items-center gap-0.5">
                      <AlertTriangle className="h-2 w-2" />
                      CELL
                    </div>
                  ) : null}
                  {node.id.substring(0, 3).toUpperCase()}
                </div>

                {/* Tooltip detail block */}
                <div className="mt-1 bg-slate-950/90 text-[10px] px-2 py-1 rounded text-slate-300 border border-slate-800 text-center max-w-[124px] pointer-events-none opacity-90 group-hover:opacity-100 shadow-lg">
                  <div className="font-semibold text-slate-100 truncate">{node.name}</div>
                  <div className="flex items-center justify-center gap-1.5 mt-0.5 text-slate-400 font-mono">
                    <span className="flex items-center gap-0.5">
                      <Battery className={`h-2.5 w-2.5 ${node.battery < 20 ? 'text-red-500' : 'text-slate-400'}`} />
                      {node.battery}%
                    </span>
                    <span>•</span>
                    <span>Q:{node.queueSize}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Manual Controller Help Panel */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-slate-600">
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-[11px] leading-relaxed">
          <span className="font-semibold text-slate-700 flex items-center gap-1">
            <HelpCircle className="h-3.5 w-3.5 text-emerald-600" />
            Interactivity Checklist
          </span>
          <ul className="list-disc list-inside mt-1.5 space-y-1 text-slate-500">
            <li><strong className="text-slate-700">Single Click</strong> a node to set it as the <span className="text-emerald-600 font-semibold">Sender</span>.</li>
            <li><strong className="text-slate-700">Double Click</strong> to set it as <span className="text-blue-600 font-semibold">Receiver</span>.</li>
            <li>Nodes linked by lines can bounce multi-hop packages asynchronously.</li>
          </ul>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-[11px] leading-relaxed">
          <span className="font-semibold text-slate-700 flex items-center gap-1">
            <Signal className="h-3.5 w-3.5 text-emerald-600" />
            Hardware & Gateway Override
          </span>
          <div className="mt-1.5 space-y-1">
            <p className="text-slate-500">Toggle active cellular gateways to test the Hunter Agent's protective halting filters below.</p>
            <div className="flex flex-wrap gap-1 mt-1.5">
              {nodes.slice(0, 5).map(n => (
                <button
                  key={`carrier-${n.id}`}
                  onClick={() => onToggleCarrierBridge(n.id)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-all ${
                    n.carrierBridge && n.carrierBridge !== 'None'
                      ? 'bg-red-50 text-red-700 border-red-200 font-bold'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {n.id.substring(0, 3).toUpperCase()}: {n.carrierBridge && n.carrierBridge !== 'None' ? 'Safaricom' : 'Offline'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-[11px] leading-relaxed">
          <span className="font-semibold text-slate-700 flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Hardware Relay Roles
          </span>
          <p className="text-slate-500">Nodes with Relay mode act as transit bridges. Toggle relay states below to disconnect parts of of the topology:</p>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {nodes.map(n => (
              <button
                key={`relay-${n.id}`}
                onClick={() => onToggleRelayState(n.id)}
                className={`px-1.5 py-0.5 rounded text-[9px] font-mono border transition-all ${
                  n.isRelay
                    ? 'bg-slate-900 text-emerald-400 border-slate-800'
                    : 'bg-slate-200 text-slate-500 border-slate-300'
                }`}
              >
                {n.id.substring(0, 3).toUpperCase()}: {n.isRelay ? 'RELAY' : 'END_PT'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
