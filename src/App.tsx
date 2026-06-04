import { useState, useEffect } from 'react';
import { P2PNode, DirectMessage, QueuePacket, AgentState, RadioMode, DBRecord } from './types';
import { NetworkMap } from './components/NetworkMap';
import { AgentControl } from './components/AgentControl';
import { CryptoAudioEngine } from './components/CryptoAudioEngine';
import { PayloadOptimizer } from './components/PayloadOptimizer';
import { FailureDiagnostics } from './components/FailureDiagnostics';
import { SovereigntyConsole } from './components/SovereigntyConsole';
import { Signal, Shield, Send, CheckCircle2, AlertTriangle, Radio, Megaphone, HelpCircle } from 'lucide-react';

export default function App() {
  // 1. Initial nodes & default positions representing transport hubs in Nairobi
  const baseNodes: P2PNode[] = [
    { id: 'cbd', name: 'CBD Plaza (Source)', location: { x: 45, y: 56 }, isOnline: true, radioMode: 'WIFI_DIRECT', isRelay: false, battery: 98, queueSize: 0 },
    { id: 'kbr', name: 'Kibera Market', location: { x: 34, y: 68 }, isOnline: true, radioMode: 'WIFI_DIRECT', isRelay: true, battery: 84, queueSize: 0 },
    { id: 'wst', name: 'Westlands Stage', location: { x: 38, y: 32 }, isOnline: true, radioMode: 'WIFI_DIRECT', isRelay: true, battery: 76, queueSize: 0 },
    { id: 'mtw', name: 'Muthurwa Terminal', location: { x: 58, y: 52 }, isOnline: true, radioMode: 'WIFI_DIRECT', isRelay: true, battery: 89, queueSize: 0 },
    { id: 'gik', name: 'Gikomba Sector', location: { x: 67, y: 44 }, isOnline: true, radioMode: 'WIFI_DIRECT', isRelay: true, battery: 72, queueSize: 0 },
    { id: 'kwn', name: 'Kawangware Term (Target)', location: { x: 22, y: 48 }, isOnline: true, radioMode: 'WIFI_DIRECT', isRelay: false, battery: 93, queueSize: 0 },
    { id: 'elg', name: 'Eastleigh Hub', location: { x: 74, y: 34 }, isOnline: true, radioMode: 'WIFI_DIRECT', isRelay: true, battery: 65, queueSize: 0 },
    { id: 'kgm', name: 'Kangemi Junction', location: { x: 24, y: 28 }, isOnline: true, radioMode: 'WIFI_DIRECT', isRelay: true, battery: 61, queueSize: 0 },
    { id: 'lgt', name: 'Langata Bus Relay', location: { x: 50, y: 78 }, isOnline: true, radioMode: 'WIFI_DIRECT', isRelay: true, battery: 87, queueSize: 0 },
  ];

  const [nodes, setNodes] = useState<P2PNode[]>(baseNodes);
  const [selectedSender, setSelectedSender] = useState<string | null>('cbd');
  const [selectedReceiver, setSelectedReceiver] = useState<string | null>('kwn');
  const [radioMode, setRadioMode] = useState<RadioMode>('WIFI_DIRECT');
  const [partitionTriggered, setPartitionTriggered] = useState<boolean>(false);

  // Messages log
  const [messagesLog, setMessagesLog] = useState<DirectMessage[]>([
    { id: 'init-1', senderId: 'cbd', receiverId: 'kwn', text: 'Secured pilot voice package - 4.2kbps Opus frame ready.', timestamp: '21:04', isEncrypted: true, ratchetStep: 3, nonce: 471 },
  ]);

  // Buffer input
  const [messageInput, setMessageInput] = useState('Meeting confirmed at Muthurwa local transport sector. Proceed securely.');

  // Store-and-forward queue
  const [queue, setQueue] = useState<QueuePacket[]>([]);

  // Simulation financial metrics
  const [airtimeSavedKsh, setAirtimeSavedKsh] = useState(4820); // saved KES across community network

  // Emergency SOS Broadcast parameters
  const [sosActive, setSosActive] = useState(false);
  const [sosOutputLog, setSosOutputLog] = useState<string[]>([]);

  // Database Ledger Simulation
  const [dbRecords, setDbRecords] = useState<DBRecord[]>([
    { table: 'identity_keys', key: 'IK_Primary_CBD_Hash_88a', value: '0x847dff0a911ebac74a88bcde1ff9203acd71d0e5', updatedAt: '21:04' },
    { table: 'ratchets', key: 'DH_Step_14_ActiveKey', value: '0xe7c10bdf0501a88dfb008d3e8910ea09f3e4904b82a', updatedAt: '21:04' },
    { table: 'spooled_frames', key: 'Slot_3910_DirectStandby', value: '0x00cffd821b0aa447128fdf00aa16bdc188478ef1909a', updatedAt: '21:04' }
  ]);

  // 2. Automated Agent state declarations
  const [agentState, setAgentState] = useState<AgentState>({
    scout: {
      scanning: true,
      rateLimitIntervalMs: 2000,
      killSwitchActive: false,
      discoveredPeers: ['kbr', 'wst', 'mtw', 'gik', 'kwn', 'elg', 'kgm', 'lgt'],
    },
    guardian: {
      zeroCacheVerified: true,
      complianceKenyaDP: true,
      activePublicKey: 'BURE_TEMP_DH_SEC_K62a45d0fed88e',
      humanPauseActive: true,
      keyRotationCounter: 4,
    },
    hunter: {
      routingMethod: 'ShortestPathMesh',
      commercialHaltTriggered: false,
      targetDestsVerifiedHashes: ['KWN_S_HASH_77ba3aef11'],
      pathsCalculated: [['cbd', 'wst', 'kgm', 'kwn']],
    },
  });

  const [activePath, setActivePath] = useState<string[]>(['cbd', 'wst', 'kgm', 'kwn']);
  const [txSuccessAlert, setTxSuccessAlert] = useState<string | null>(null);

  // Compute distance in pixels
  const getDistance = (n1: P2PNode, n2: P2PNode) => {
    return Math.sqrt(Math.pow(n1.location.x - n2.location.x, 2) + Math.pow(n1.location.y - n2.location.y, 2));
  };

  // Re-compute routing paths and reactive alerts when nodes, radio modes, or selections shift
  useEffect(() => {
    const connectionThreshold = radioMode === 'WIFI_DIRECT' ? 120 : 80;

    // BFS Pathfinder
    if (selectedSender && selectedReceiver) {
      const queueBfs: { current: string; path: string[] }[] = [{ current: selectedSender, path: [selectedSender] }];
      const visited = new Set<string>();
      visited.add(selectedSender);
      let calculatedPath: string[] = [];

      while (queueBfs.length > 0) {
        const { current, path } = queueBfs.shift()!;
        if (current === selectedReceiver) {
          calculatedPath = path;
          break;
        }

        const currNode = nodes.find(n => n.id === current);
        if (!currNode || !currNode.isOnline) continue;

        for (const neighbor of nodes) {
          if (neighbor.id === current || !neighbor.isOnline || visited.has(neighbor.id)) continue;
          const dist = getDistance(currNode, neighbor);
          if (dist <= connectionThreshold) {
            visited.add(neighbor.id);
            queueBfs.push({ current: neighbor.id, path: [...path, neighbor.id] });
          }
        }
      }

      setActivePath(calculatedPath);

      // Check for Safaricom/Airtel gateway path breach - Hunter Agent Rules
      let bridgeHalt = false;
      if (calculatedPath.length > 0) {
        for (const nodeId of calculatedPath) {
          const node = nodes.find(n => n.id === nodeId);
          if (node?.carrierBridge && node.carrierBridge !== 'None') {
            bridgeHalt = true;
          }
        }
      }

      setAgentState(prev => ({
        ...prev,
        hunter: {
          ...prev.hunter,
          commercialHaltTriggered: bridgeHalt,
          pathsCalculated: calculatedPath.length > 0 ? [calculatedPath] : [],
        },
      }));
    } else {
      setActivePath([]);
    }
  }, [nodes, selectedSender, selectedReceiver, radioMode]);

  // Synchronise mock Database Ledger visual state with active transactions
  useEffect(() => {
    const records: DBRecord[] = [
      {
        table: 'identity_keys',
        key: `IK_${selectedSender || 'cbd'}_LocalKey`,
        value: agentState.guardian.activePublicKey,
        updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      },
      {
        table: 'ratchets',
        key: `DH_Step_${agentState.guardian.keyRotationCounter}_Scalar`,
        value: `0x${Math.floor(Math.random() * 1e16).toString(16)}${Math.floor(Math.random() * 1e16).toString(16)}`,
        updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      }
    ];

    // Add spooled packet archives to visual database ledger
    queue.forEach((p, idx) => {
      records.push({
        table: 'spooled_frames',
        key: `Slot_${idx}_${p.id}`,
        value: `0x${p.binaryPayload.encryptedPayloadData}_NONCE_${p.binaryPayload.messageNonce}`,
        updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      });
    });

    setDbRecords(records);
  }, [agentState.guardian.activePublicKey, agentState.guardian.keyRotationCounter, queue, selectedSender]);

  // Apply User Profile triggers
  const handleApplyProfile = (profileId: string) => {
    if (profileId === 'farmer') {
      setRadioMode('BLE_MESH');
      setNodes(prev =>
        prev.map(n => {
          if (n.id === 'kbr') return { ...n, battery: 22 }; // heavy utility depletion
          if (n.id === 'kgm') return { ...n, battery: 29 };
          return n;
        })
      );
      setAgentState(prev => ({
        ...prev,
        scout: { ...prev.scout, rateLimitIntervalMs: 5000 } // power saving rate limits
      }));
    } else if (profileId === 'boda') {
      setRadioMode('WIFI_DIRECT');
      setNodes(prev => prev.map(n => ({ ...n, battery: 95 }))); // high battery charge from dynamo
    } else if (profileId === 'trader') {
      setRadioMode('WIFI_DIRECT');
      setNodes(baseNodes); // standard default
    } else if (profileId === 'health') {
      setRadioMode('BLE_MESH');
      setAgentState(prev => ({
        ...prev,
        guardian: {
          ...prev.guardian,
          complianceKenyaDP: true,
          keyRotationCounter: prev.guardian.keyRotationCounter + 2 // instant rotation
        }
      }));
    }
    setTxSuccessAlert(`Applied ${profileId.toUpperCase()} profile presets to the nodes.`);
    setTimeout(() => setTxSuccessAlert(null), 3000);
  };

  // Human SOS Flooding mode
  const handleTriggerSOS = () => {
    setSosActive(true);
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Flood the mesh by queueing priority SOS messages to all online nodes
    const activeOnlineDestinations = nodes.filter(n => n.id !== 'cbd' && n.isOnline);
    const packetsToQueue: QueuePacket[] = activeOnlineDestinations.map(destNode => ({
      id: `sos-${destNode.id}-${Date.now()}`,
      destinationNodeId: destNode.id,
      binaryPayload: {
        senderIdentityHash: 'SOS_FLOOD_IDENTITY_00000',
        messageNonce: 999,
        encryptedPayloadData: 'ff00ff00ff00ff00_EMERGENCY_SOS',
        hopTTL: 16
      },
      addedTime: Date.now(),
      priority: 'SOS',
      expiryTime: Date.now() + 1800000 // 30 minutes longevity
    }));

    setQueue(prev => [...prev, ...packetsToQueue]);
    
    // Add explicitly to chat log
    const sosMsg: DirectMessage = {
      id: `msg-sos-${Date.now()}`,
      senderId: 'SYSTEM',
      receiverId: 'ALL_NODES',
      text: '⚠️ EMERGENCY CRITICAL SOS: Power failure or telecom shutdown detected. Regional mesh emergency beacon deployed.',
      timestamp,
      isEncrypted: false,
      ratchetStep: 0,
      nonce: 999,
      isSOS: true
    };

    setMessagesLog(prev => [...prev, sosMsg]);
    setSosOutputLog([
      `[${timestamp}] Emergency SOS triggered at CBD Plaza.`,
      `[${timestamp}] Flooded ${packetsToQueue.length} priority SOS packets into BLE/WiFi transceivers.`,
      `[${timestamp}] Scout Agent locks transmission frequency to SOS Priority.`,
      `[${timestamp}] Bypassed standard routing bounds to hit ${packetsToQueue.map(p => p.destinationNodeId.toUpperCase()).join(', ')}.`
    ]);

    setTimeout(() => {
      setSosActive(false);
    }, 4000);
  };

  // Handle high-mobility node movement (Buses depart)
  const handleTriggerPartition = () => {
    if (!partitionTriggered) {
      // Displace relays far away
      setNodes(prev =>
        prev.map(n => {
          if (n.id === 'kbr') return { ...n, location: { x: 12, y: 88 } }; // kibera moves
          if (n.id === 'lgt') return { ...n, location: { x: 92, y: 85 } }; // langata bus moves
          if (n.id === 'elg') return { ...n, location: { x: 93, y: 18 } }; // Eastleigh moves
          if (n.id === 'gik') return { ...n, location: { x: 95, y: 24 } }; // Gikomba moves
          return n;
        })
      );
      setPartitionTriggered(true);
    } else {
      // Return nodes to defaults
      setNodes(baseNodes);
      setPartitionTriggered(false);

      // Trigger automatic simulation of Store-and-Forward queue discharging as nodes reconnect!
      if (queue.length > 0) {
        setTxSuccessAlert(`Asynchronous loop cleared! Discharge of ${queue.length} buffered E2EE packs completed safely.`);
        setAirtimeSavedKsh(prev => prev + queue.length * 35);
        
        // Append all queued messages to the active decrypted log (simulation representation)
        const newLogs: DirectMessage[] = queue.map(q => ({
          id: q.id,
          senderId: selectedSender || 'cbd',
          receiverId: q.destinationNodeId,
          text: `[DTN Flushed] Encrypted Frame payload verified successfully.`,
          timestamp: 'Now',
          isEncrypted: true,
          ratchetStep: 5,
          nonce: q.binaryPayload.messageNonce,
        }));

        setMessagesLog(prev => [...prev, ...newLogs]);
        setQueue([]);
      }
    }
  };

  // Node attributes change
  const handleSelectNode = (nodeId: string, role: 'sender' | 'receiver') => {
    // If kill switch is active, discoverability is severed
    if (agentState.scout.killSwitchActive) return;

    if (role === 'sender') {
      setSelectedSender(nodeId);
      if (nodeId === selectedReceiver) setSelectedReceiver(null);
    } else {
      if (nodeId !== selectedSender) {
        setSelectedReceiver(nodeId);
      }
    }
  };

  const handleToggleNodeOnline = (nodeId: string) => {
    setNodes(prev => prev.map(n => (n.id === nodeId ? { ...n, isOnline: !n.isOnline } : n)));
  };

  const handleToggleRelayState = (nodeId: string) => {
    setNodes(prev => prev.map(n => (n.id === nodeId ? { ...n, isRelay: !n.isRelay } : n)));
  };

  const handleToggleCarrierBridge = (nodeId: string) => {
    setNodes(prev =>
      prev.map(n =>
        n.id === nodeId ? { ...n, carrierBridge: n.carrierBridge === 'Safaricom' ? 'None' : 'Safaricom' } : n
      )
    );
  };

  const [rotationPending, setRotationPending] = useState(false);
  const handleRotateKeys = () => {
    if (agentState.guardian.humanPauseActive) {
      setRotationPending(true);
      setTimeout(() => {
        const randomHex = Math.floor(Math.random() * 1e16).toString(16);
        setAgentState(prev => ({
          ...prev,
          guardian: {
            ...prev.guardian,
            activePublicKey: `BURE_TEMP_DH_SEC_${randomHex}`,
            keyRotationCounter: prev.guardian.keyRotationCounter + 1,
          },
        }));
        setRotationPending(false);
      }, 1500);
    } else {
      const randomHex = Math.floor(Math.random() * 1e16).toString(16);
      setAgentState(prev => ({
        ...prev,
        guardian: {
          ...prev.guardian,
          activePublicKey: `BURE_TEMP_DH_SEC_${randomHex}`,
          keyRotationCounter: prev.guardian.keyRotationCounter + 1,
        },
      }));
    }
  };


  // Scout Agent Actions
  const handleTriggerKillSwitch = () => {
    setAgentState(prev => {
      const active = !prev.scout.killSwitchActive;
      return {
        ...prev,
        scout: {
          ...prev.scout,
          killSwitchActive: active,
          scanning: !active,
        },
      };
    });
  };

  const handleSetRateLimit = (ms: number) => {
    setAgentState(prev => ({
      ...prev,
      scout: { ...prev.scout, rateLimitIntervalMs: ms },
    }));
  };

  const handleExecuteScan = () => {
    setAgentState(prev => ({
      ...prev,
      scout: { ...prev.scout, scanning: true },
    }));
    setTimeout(() => {
      setAgentState(prev => ({
        ...prev,
        scout: { ...prev.scout, scanning: false },
      }));
    }, 1500);
  };

  const handleSendMessage = () => {
    if (!selectedSender || !selectedReceiver) return;

    // Check if commercial bridge is hit
    if (agentState.hunter.commercialHaltTriggered) {
      alert("Halt! Safe routing is disrupted due to commercial cell carriers on path.");
      return;
    }

    const senderNode = nodes.find(n => n.id === selectedSender);
    const receiverNode = nodes.find(n => n.id === selectedReceiver);

    // If path is continuous, send successfully
    if (activePath.length > 0) {
      const newMsg: DirectMessage = {
        id: `msg-${Date.now()}`,
        senderId: selectedSender,
        receiverId: selectedReceiver,
        text: messageInput,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isEncrypted: true,
        ratchetStep: agentState.guardian.keyRotationCounter + 1,
        nonce: Math.floor(Math.random() * 1000),
      };

      setMessagesLog(prev => [...prev, newMsg]);
      setMessageInput('');
      setAirtimeSavedKsh(prev => prev + 25); // increment airtime saved metric
      setTxSuccessAlert(`E2EE Frame transmitted cleanly through ${activePath.length - 2} intermediate relays.`);
      setTimeout(() => setTxSuccessAlert(null), 4000);
    } else {
      // Path is broken! Queue it asynchronously
      const newPacket: QueuePacket = {
        id: `pkt-${Date.now()}`,
        destinationNodeId: selectedReceiver,
        binaryPayload: {
          senderIdentityHash: 'cbd_e2ee0a71f0081d',
          messageNonce: Math.floor(Math.random() * 1000),
          encryptedPayloadData: 'e89ffcde8d7a123bc789a',
          hopTTL: 16,
        },
        addedTime: Date.now(),
        priority: 'High',
        expiryTime: Date.now() + 600000, // 10 minutes expiry limits
      };

      setQueue(prev => [...prev, newPacket]);
      setMessageInput('');
      setTxSuccessAlert('Direct path fragmented. Envelope buffered in localized Store-and-Forward priority queue.');
      setTimeout(() => setTxSuccessAlert(null), 4000);
    }
  };

  const handleInjectSimPacket = (priority: 'High' | 'Medium' | 'Low') => {
    if (!selectedReceiver) return;
    const mockPacket: QueuePacket = {
      id: `sim-pkt-${Date.now()}`,
      destinationNodeId: selectedReceiver,
      binaryPayload: {
        senderIdentityHash: 'cbd_e2ee0a71f0081d',
        messageNonce: Math.floor(Math.random() * 1000),
        encryptedPayloadData: 'aff11728daff3c6e9914',
        hopTTL: 12,
      },
      addedTime: Date.now(),
      priority,
      expiryTime: Date.now() + 300000,
    };
    setQueue(prev => [...prev, mockPacket]);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 antialiased selection:bg-emerald-150">
      {/* HEADER ROW */}
      <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-950 px-6 py-4 text-white shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-emerald-600 rounded-xl flex items-center justify-center font-display font-extrabold text-xl font-bold tracking-tight text-slate-900">
              BT
            </div>
            <div>
              <h1 className="font-display font-bold text-lg md:text-xl tracking-wide flex items-center gap-2">
                BureTalk Decentralized Operator
                <span className="text-[10px] bg-emerald-950 text-emerald-400 font-mono font-bold tracking-wider px-2 py-0.5 rounded border border-emerald-900">
                  OFFLINE-FIRST P2P
                </span>
                <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded">
                  v3.1.2-beta
                </span>
              </h1>
              <p className="text-slate-400 text-xs">安全アフリカ Zero-Cost Secure Community RF Mesh Transceiver Platform</p>
            </div>
          </div>

          {/* Savings metric counter & status */}
          <div className="flex items-center gap-4 animate-fade-in">
            <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800 text-right">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">Community Airtime Saved</span>
              <span className="font-mono text-emerald-400 text-lg font-bold">Ksh {airtimeSavedKsh.toLocaleString()}</span>
            </div>

            <div className="flex flex-col items-end">
              <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                ZERO MONETARY BILLS
              </span>
              <span className="text-[11px] text-emerald-500 font-bold uppercase">Safaricom monopoly bypassed</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-8">
        
        {/* EMPATHETIC HERO CARD (CONTEXT SCARCE CAPITALS SAVINGS ANALYSIS) */}
        <div className="bg-slate-900 text-slate-100 p-6 rounded-2xl border border-slate-950 shadow-md flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
              <h2 className="font-display font-bold text-xl text-yellow-500">The 5 Whys: Cellular Tariff Scarcity Matrix</h2>
            </div>
            <p className="text-slate-300 text-xs leading-relaxed">
              Why do citizens lack access to open communications? Because voice airtime structures impose daily predatory cash outlays. BureTalk provides absolute zero-cost communication across local trading hubs utilizing Wi-Fi Direct and BLE radios, strictly enforcing E2EE without dependencies on commercial cellular networks.
            </p>
          </div>

          {/* RADIO SELECTOR SWITCH */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2 flex-shrink-0 w-full lg:w-auto">
            <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">HARDWARE TRANSCEIVER SCHEME</span>
            <div className="flex gap-2 text-xs">
              <button
                onClick={() => setRadioMode('WIFI_DIRECT')}
                className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-1.5 transition ${
                  radioMode === 'WIFI_DIRECT' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-900 text-slate-400'
                }`}
              >
                Wi-Fi Direct (100m - High Speed)
              </button>
              <button
                onClick={() => setRadioMode('BLE_MESH')}
                className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-1.5 transition ${
                  radioMode === 'BLE_MESH' ? 'bg-blue-600 text-white shadow' : 'bg-slate-900 text-slate-400'
                }`}
              >
                BLE Mesh (30m - Asynchronous)
              </button>
            </div>
          </div>
        </div>

        {/* NOTIFICATION FLASHER */}
        {txSuccessAlert && (
          <div className="p-4 bg-emerald-100 text-emerald-900 border-l-4 border-emerald-500 rounded-r-xl text-xs font-semibold flex items-center gap-2 shadow-sm animate-pulse">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 animate-bounce" />
            <span>{txSuccessAlert}</span>
          </div>
        )}

        {/* CRISIS EMERGENCY BROADCAST MATRIX COMPONENT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-gradient-to-r from-red-900 to-slate-900 text-white rounded-2xl p-6 border border-red-950 shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-2">
              <span className="px-2.5 py-1 bg-red-600 font-mono font-bold text-[10px] tracking-wider rounded border border-red-500 uppercase flex items-center gap-1 w-max">
                <AlertTriangle className="h-3 w-3 animate-ping" />
                Zero-Internet Disaster Beacon State
              </span>
              <h3 className="font-display font-extrabold text-2xl text-red-100 tracking-tight flex items-center gap-2">
                CRISIS SOS BROADCAST FLOODING
              </h3>
              <p className="text-slate-300 text-xs leading-relaxed max-w-lg">
                Requires zero coordinate tracking, zero SIM card registration, and works completely offline. Triggering this floods critical emergency envelopes to every adjacent device within radio reach.
              </p>
            </div>

            <button
              onClick={handleTriggerSOS}
              className="flex-shrink-0 animate-pulse px-6 py-3.5 bg-red-600 hover:bg-red-700 text-white font-display font-black text-sm rounded-xl transition shadow border border-red-500 active:scale-95 flex items-center gap-2"
            >
              <Megaphone className="h-5 w-5" />
              TRIGGER REGIONAL SOS MESH FLOOD
            </button>
          </div>

          {/* SOS Real-time Command Log */}
          <div className="bg-slate-950 border border-slate-900 text-slate-300 rounded-2xl p-4 flex flex-col justify-between font-mono text-[10.5px]">
            <div>
              <span className="text-[9px] text-red-400 font-bold block mb-1">REAL-TIME SOS MULTI-HOP TELEMETRY LOG</span>
              <div className="space-y-1.5 max-h-[100px] overflow-y-auto">
                {sosOutputLog.length === 0 ? (
                  <span className="text-slate-500">Standby. Trigger an SOS Broadcast to preview asynchronous multi-hop telemetry logs here.</span>
                ) : (
                  sosOutputLog.map((log, index) => (
                    <div key={index} className="text-emerald-400 break-words leading-tight">
                      ✔️ {log}
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="text-[9px] text-slate-500 border-t border-slate-900 pt-2 text-right">
              ENCRYPTED UNDER DISASTER KEYS
            </div>
          </div>
        </div>

        {/* SECTION 1: NETWORK MAP TOPOLOGY */}
        <section id="topo-map">
          <NetworkMap
            nodes={nodes}
            selectedSender={selectedSender}
            selectedReceiver={selectedReceiver}
            activePath={activePath}
            partitionTriggered={partitionTriggered}
            radioMode={radioMode}
            onSelectNode={handleSelectNode}
            onToggleNodeOnline={handleToggleNodeOnline}
            onToggleRelayState={handleToggleRelayState}
            onToggleCarrierBridge={handleToggleCarrierBridge}
          />
        </section>

        {/* SECTION 2: SOVEREIGNTY CONSOLE */}
        <section id="sovereignty-module">
          <SovereigntyConsole
            radioMode={radioMode}
            onSetRadioMode={setRadioMode}
            nodes={nodes}
            onApplyProfile={handleApplyProfile}
            dbRecords={dbRecords}
            onRotateKeys={handleRotateKeys}
          />
        </section>

        {/* CHAT INTERACTIVE AND AGENTS SECTION */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* CHAT TERMINAL STREAM */}
          <div className="xl:col-span-1 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between h-[450px]">
            <div className="space-y-3 flex-1 flex flex-col min-h-0">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <span className="font-display font-semibold text-sm text-slate-800 flex items-center gap-1.5">
                  <Radio className="h-4 w-4 text-emerald-600 animate-pulse" />
                  P2P Active Decoupled Stream
                </span>
                <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                  E2EE RAT-STEP: {agentState.guardian.keyRotationCounter}
                </span>
              </div>

              {/* Chat bubble block */}
              <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 text-xs">
                {messagesLog.map((msg) => (
                  <div key={msg.id} className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>Sender: {msg.senderId.toUpperCase()}</span>
                      <span>Nonce: {msg.nonce}</span>
                    </div>
                    <div className={`p-3 rounded-2xl font-sans space-y-1 shadow-sm border ${
                      msg.isSOS ? 'bg-red-950 text-red-100 border-red-900' : 'bg-slate-900 text-slate-100 border-slate-950'
                    }`}>
                      <div className="break-words leading-relaxed">{msg.text}</div>
                      <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono mt-2 pt-1.5 border-t border-slate-800/50">
                        <span className={`${msg.isSOS ? 'text-red-400' : 'text-emerald-400'} flex items-center gap-1 text-[8.5px]`}>
                          <Shield className="h-3 w-3" />
                          {msg.isSOS ? 'LOCAL DISASTER BYPASS' : 'VERIFIED AES-GCM'}
                        </span>
                        <span>Time: {msg.timestamp}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Micro input form */}
            <div className="mt-4 pt-3 border-t border-slate-150 space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder={selectedSender && selectedReceiver ? "Send secure voice or text..." : "Select nodes on topology to activate..."}
                  disabled={!selectedSender || !selectedReceiver}
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500 transition disabled:opacity-50"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!selectedSender || !selectedReceiver || !messageInput}
                  className="px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 text-white rounded-xl transition flex items-center justify-center"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="text-[9px] text-slate-400 leading-tight">
                Sender: <span className="font-bold text-slate-600">{selectedSender?.toUpperCase() || 'None'}</span> • Receiver: <span className="font-bold text-slate-600">{selectedReceiver?.toUpperCase() || 'None'}</span>
              </p>
            </div>
          </div>

          {/* DYNAMIC AGENT CONTROLLER CONSOLE (MIDDLE/RIGHT) */}
          <div className="xl:col-span-2">
            <AgentControl
              agentState={agentState}
              selectedSender={selectedSender}
              selectedReceiver={selectedReceiver}
              nodes={nodes}
              onTriggerKillSwitch={handleTriggerKillSwitch}
              onRotateKeys={handleRotateKeys}
              onToggleKenyaDP={() => setAgentState(p => ({ ...p, guardian: { ...p.guardian, complianceKenyaDP: !p.guardian.complianceKenyaDP } }))}
              onToggleHumanPause={() => setAgentState(p => ({ ...p, guardian: { ...p.guardian, humanPauseActive: !p.guardian.humanPauseActive } }))}
              onSetRateLimit={handleSetRateLimit}
              onExecuteScan={handleExecuteScan}
            />
          </div>
        </div>

        {/* SECTION 4: PAYLOAD DATA SCHEMAS & X3DH HANDSHAKE CO-ORDINATIONS */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <CryptoAudioEngine
            activePublicKey={agentState.guardian.activePublicKey}
            onRotateKeys={handleRotateKeys}
          />
          <PayloadOptimizer
            inputMessage={messageInput}
            onChangeMessage={setMessageInput}
            senderHash={agentState.guardian.activePublicKey}
            receiverHash="KWN_CLIENT_PK_f558d11c"
          />
        </div>

        {/* SECTION 5: HIGH MOBILITY NETWORK PARTITIONS */}
        <section id="diagnostics-fail">
          <FailureDiagnostics
            queue={queue}
            partitionTriggered={partitionTriggered}
            onTriggerPartition={handleTriggerPartition}
            onClearQueue={() => setQueue([])}
            onSendSimulationPacket={handleInjectSimPacket}
          />
        </section>
      </main>

      <footer className="bg-slate-900 border-t border-slate-950 py-8 px-6 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-display font-semibold text-slate-200 text-sm">BureTalk Offline Mesh Infrastructure</p>
            <p>Designed strictly for localized budget Android transceivers in resource-scarce community grids.</p>
          </div>
          <div className="text-right">
            <p>Sovereign E2EE Compliance Matrix • Kenya Data Protection Act Ruleset Met</p>
            <p className="font-mono text-[10px] text-slate-500 mt-1">NO TELEMETRY SCRIPTS ACTIVE • PURE HARDWARE LINK MODE</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
