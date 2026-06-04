import React, { useState } from 'react';
import { UserProfile, ThreatMitigation, DBRecord, RadioMode, P2PNode } from '../types';
import { ShieldAlert, Users, Layers, ShieldCheck, Database, HelpCircle, AlertOctagon, Sparkles, RefreshCw, Key, ArrowRight, Battery, Cpu } from 'lucide-react';

interface SovereigntyConsoleProps {
  radioMode: RadioMode;
  onSetRadioMode: (mode: RadioMode) => void;
  nodes: P2PNode[];
  onApplyProfile: (profileId: string) => void;
  dbRecords: DBRecord[];
  onRotateKeys: () => void;
}

export const SovereigntyConsole: React.FC<SovereigntyConsoleProps> = ({
  radioMode,
  onSetRadioMode,
  nodes,
  onApplyProfile,
  dbRecords,
  onRotateKeys,
}) => {
  const [activeTab, setActiveTab] = useState<'journeys' | 'threats' | 'sqlite'>('journeys');

  // Human user persona specifications
  const profiles: UserProfile[] = [
    {
      id: 'farmer',
      role: 'Rural Farmer (Limuru Grid)',
      icon: '🌾',
      description: 'Coordinates product deliveries to urban markets. Relies on low-power continuous Bluetooth relaying on second-hand low-spec phones to conserve physical utility credit.',
      typicalConstraint: 'Weak or zero grid power. Highly budget-sensitive.',
      recommendedMode: 'BLE_MESH',
      defaultBattery: 38,
    },
    {
      id: 'boda',
      role: 'Boda Boda Rider (Transit Hubs)',
      icon: '🏍️',
      description: 'Constantly mobile between bus terminals. Relies on Wi-Fi Direct multi-hop handshakes for instant, high-bandwidth voice coordination as bikes cross paths.',
      typicalConstraint: 'High-mobility frequency, rapid topology splits.',
      recommendedMode: 'WIFI_DIRECT',
      defaultBattery: 92,
    },
    {
      id: 'trader',
      role: 'Muthurwa Market Trader',
      icon: '🍅',
      description: 'Operates in dense, bustling trade corridors. Acts as a core stationary relay node to pass family notifications from local wholesalers inside concrete market blocks.',
      typicalConstraint: 'Severe RF multipath interference between steel structures.',
      recommendedMode: 'WIFI_DIRECT',
      defaultBattery: 78,
    },
    {
      id: 'health',
      role: 'Community Health Worker',
      icon: '🩺',
      description: 'Requires absolute bulletproof privacy under the Kenya Data Protection Act. Uses strict E2EE ratchets with mandatory user safety approvals for health diagnosis updates.',
      typicalConstraint: 'Requires maximum E2EE verification & anti-metadata leaks.',
      recommendedMode: 'BLE_MESH',
      defaultBattery: 85,
    },
  ];

  const [threats, setThreats] = useState<ThreatMitigation[]>([
    {
      id: 'sybil-1',
      attackName: 'Sybil Identity Poisoning',
      vector: 'Malicious adversary spawns 100 virtual P2P radio nodes to flood the local discovery mesh.',
      mitigationAgent: 'Scout',
      status: 'MITIGATED',
      technicalRule: 'Rank Governance enforces mandatory hardware MAC signature verification. Discards un-paired nodes.',
    },
    {
      id: 'replay-2',
      attackName: 'Eavesdropper Frame Replay',
      vector: 'External passive radio scanner captures previous encrypted voice packets and relays them.',
      mitigationAgent: 'Guardian',
      status: 'MITIGATED',
      technicalRule: 'Double Ratchet deletes old session keychains immediately. Decryption fails on stale nonces.',
    },
    {
      id: 'tariff-3',
      attackName: 'Billing Corridor Injection',
      vector: 'Adversary node attempts to bridge mesh traffic onto a cellular Airtel/Safaricom tariff trunk.',
      mitigationAgent: 'Hunter',
      status: 'MITIGATED',
      technicalRule: 'Hunter automatically triggers full path routing halt if calculated route incurs monetary bills.',
    },
  ]);

  const [selectedProfile, setSelectedProfile] = useState<string>('trader');

  const handleSelectProfile = (id: string) => {
    setSelectedProfile(id);
    onApplyProfile(id);
  };

  const handleTriggerMockAttack = (id: string) => {
    setThreats(prev =>
      prev.map(t => (t.id === id ? { ...t, status: t.status === 'MITIGATED' ? 'ATTACK_ATTEMPT' : 'MITIGATED' } : t))
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Top Selector Ribbon */}
      <div className="bg-slate-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800">
        <h3 className="font-display font-semibold text-lg text-white flex items-center gap-2">
          <Layers className="h-5 w-5 text-emerald-500" />
          Sovereignty Context Matrix
        </h3>
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px] font-medium text-slate-400">
          <button
            onClick={() => setActiveTab('journeys')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
              activeTab === 'journeys' ? 'bg-slate-800 text-white font-bold' : 'hover:text-slate-200'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Human Journeys
          </button>
          <button
            onClick={() => setActiveTab('threats')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
              activeTab === 'threats' ? 'bg-slate-800 text-white font-bold' : 'hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Threat Model
          </button>
          <button
            onClick={() => setActiveTab('sqlite')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
              activeTab === 'sqlite' ? 'bg-slate-800 text-white font-bold' : 'hover:text-slate-200'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            Local IndexedDB
          </button>
        </div>
      </div>

      <div className="p-6">
        {/* TAB 1: USER JOURNEYS */}
        {activeTab === 'journeys' && (
          <div className="space-y-6">
            <div className="text-xs text-slate-500">
              Select an African trading or transit profile to simulate regional communication constraints. Applying a profile mutates the active hardware battery ratios and recommended transceiving radios for the community mesh nodes.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {profiles.map((profile) => {
                const isSelected = selectedProfile === profile.id;
                return (
                  <button
                    key={profile.id}
                    onClick={() => handleSelectProfile(profile.id)}
                    className={`p-4 rounded-xl text-left border-2 transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/50 shadow-sm'
                        : 'border-slate-100 bg-slate-50 hover:bg-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div>
                      <span className="text-2xl block mb-2">{profile.icon}</span>
                      <h4 className="font-display font-semibold text-xs text-slate-850">{profile.role}</h4>
                      <p className="text-slate-500 text-[10.5px] mt-1.5 leading-snug h-20 overflow-hidden text-ellipsis">
                        {profile.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200 space-y-2">
                      <div className="text-[9.5px] font-mono text-slate-400">
                        <Battery className="h-3 w-3 inline mr-1 text-slate-500" />
                        Init Batt: {profile.defaultBattery}%
                      </div>
                      <div className={`text-[10px] font-bold font-mono ${isSelected ? 'text-emerald-700' : 'text-slate-500'}`}>
                        Radio: {profile.recommendedMode.replace('_', ' ')}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Profile Detail Callout */}
            {selectedProfile && (
              <div className="p-4 bg-slate-900 text-slate-100 rounded-xl space-y-3 border border-slate-950">
                {(() => {
                  const prof = profiles.find(p => p.id === selectedProfile);
                  if (!prof) return null;
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                      <div>
                        <span className="text-[10px] uppercase font-mono text-emerald-400 tracking-wider">Applied Profile Context</span>
                        <strong className="block text-sm text-white mt-1 font-display">{prof.role}</strong>
                        <p className="text-slate-400 text-[11px] mt-1">{prof.description}</p>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-mono text-emerald-400 tracking-wider">Regional Scarcity Constraints</span>
                        <div className="mt-1.5 p-2 bg-slate-950 rounded border border-slate-800 text-[11px] text-yellow-500 font-mono">
                          {prof.typicalConstraint}
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-mono text-emerald-400 tracking-wider">Multi-hop Mitigation Strategy</span>
                        <div className="mt-1.5 text-slate-300 text-[11px] leading-relaxed">
                          BureTalk locks in <strong className="text-emerald-400">{prof.recommendedMode}</strong> transceivers to safeguard resources, operating directly through direct micro-loops bypassing cellular commercial corridors completely.
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: THREAT MODEL MODULE */}
        {activeTab === 'threats' && (
          <div className="space-y-6">
            <div className="text-xs text-slate-500 leading-relaxed">
              An offline decentralized communication system with zero continuous internet operates on dangerous RF grounds. Active adversaries near Nairobi stages could attempt to exploit link behaviors. Here is our secure technical audit matrix:
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {threats.map((threat) => (
                <div
                  key={threat.id}
                  className={`p-4 rounded-xl border flex flex-col justify-between ${
                    threat.status === 'ATTACK_ATTEMPT'
                      ? 'border-red-300 bg-red-50/50'
                      : 'border-slate-200 bg-white shadow-sm'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded ${
                        threat.status === 'ATTACK_ATTEMPT' ? 'bg-red-200 text-red-800 animate-pulse' : 'bg-slate-100 text-slate-700'
                      }`}>
                        STATUS: {threat.status}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">Agent: {threat.mitigationAgent}</span>
                    </div>

                    <div>
                      <h4 className="font-display font-semibold text-sm text-slate-850">{threat.attackName}</h4>
                      <p className="text-slate-500 text-[11px] mt-1.5 leading-relaxed">{threat.vector}</p>
                    </div>

                    <div className="p-2.5 bg-slate-900 rounded-lg text-slate-100 border border-slate-950">
                      <span className="text-[9px] text-emerald-400 font-mono font-bold block uppercase">Core Decoupled Rule:</span>
                      <p className="text-[10px] font-mono text-slate-300 mt-0.5 leading-relaxed">{threat.technicalRule}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <button
                      onClick={() => handleTriggerMockAttack(threat.id)}
                      className={`w-full py-1.5 text-xs rounded transition font-mono ${
                        threat.status === 'ATTACK_ATTEMPT'
                          ? 'bg-red-600 hover:bg-red-700 text-white font-bold'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {threat.status === 'ATTACK_ATTEMPT' ? '⚡ CLEAR THREAT INJECTION' : '模拟 INJECT SECURITY ATTACK'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-150 text-xs text-slate-500 leading-relaxed flex gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong>Autonomous Security Assertion:</strong> BureTalk`s E2EE mechanisms do not depend on a central Certificate Authority (CA). By utilizing static peer ID signatures combined with asynchronous key ratcheting loops, security bounds are perfectly calculated even across completely fragmented network spans.
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LOCAL SQLite/IndexedDB LEDGER VIEW */}
        {activeTab === 'sqlite' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs text-slate-500">
                To keep budget devices operating efficiently, communication logs, key bundles, and spooled frames are stored on a local flat file database (SQLite/IndexedDB represent).
              </div>
              <button
                onClick={onRotateKeys}
                className="flex-shrink-0 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-mono flex items-center gap-1"
              >
                <RefreshCw className="h-3 w-3" />
                Trigger DB State Refresh
              </button>
            </div>

            {/* Simulated Database Records UI */}
            <div className="bg-slate-900 border border-slate-950 rounded-xl overflow-hidden font-mono text-[10.5px]">
              <div className="grid grid-cols-4 bg-slate-950 px-4 py-2.5 text-slate-400 font-bold border-b border-slate-800">
                <div>LEDGER_TABLE</div>
                <div className="col-span-1">PRIMARY_KEY_ID</div>
                <div className="col-span-2">BLOB / CRYPT_STATE_VALUE</div>
              </div>

              <div className="divide-y divide-slate-800 max-h-[220px] overflow-y-auto">
                {dbRecords.map((record, index) => (
                  <div key={index} className="grid grid-cols-4 px-4 py-2.5 text-slate-300 hover:bg-slate-950/20 transition">
                    <div className="text-emerald-400 font-semibold">{record.table.toUpperCase()}</div>
                    <div className="truncate text-slate-400 pr-2">{record.key}</div>
                    <div className="col-span-2 break-all text-amber-300 truncate font-mono text-[10px] bg-slate-950 px-2 py-1 rounded" title={record.value}>
                      {record.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 bg-pearl-50 border border-slate-200 rounded-lg text-[10.5px] text-slate-500 font-mono tracking-tight leading-snug flex items-center justify-between">
              <span>🗄️ LOCAL STORAGE STANDARD IN USE: SQLite v3.45 compiled in pure WebAssembly Web client.</span>
              <span className="text-emerald-600 font-bold">100% OFFLINE PERSISTENT</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
