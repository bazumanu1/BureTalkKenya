export type RadioMode = 'WIFI_DIRECT' | 'BLE_MESH';

export interface P2PNode {
  id: string;
  name: string;
  location: { x: number; y: number };
  isOnline: boolean;
  radioMode: RadioMode;
  isRelay: boolean;
  battery: number;
  carrierBridge?: 'None' | 'Safaricom' | 'Airtel'; // Simulated commercial gateway
  queueSize: number;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
  isEncrypted: boolean;
  ratchetStep: number;
  nonce: number;
  isSOS?: boolean;
}

export interface BinaryPayload {
  senderIdentityHash: string; // 32-byte representing Hex
  messageNonce: number;       // Integer
  encryptedPayloadData: string; // Hex payload
  hopTTL: number;             // Byte
}

export interface QueuePacket {
  id: string;
  destinationNodeId: string;
  binaryPayload: BinaryPayload;
  addedTime: number;
  priority: 'High' | 'Medium' | 'Low' | 'SOS';
  expiryTime: number;
}

export interface AgentState {
  scout: {
    scanning: boolean;
    rateLimitIntervalMs: number;
    killSwitchActive: boolean;
    discoveredPeers: string[];
  };
  guardian: {
    zeroCacheVerified: boolean;
    complianceKenyaDP: boolean;
    activePublicKey: string;
    humanPauseActive: boolean;
    keyRotationCounter: number;
  };
  hunter: {
    routingMethod: 'ShortestPathMesh' | 'StoreAndForward';
    commercialHaltTriggered: boolean;
    targetDestsVerifiedHashes: string[];
    pathsCalculated: string[][];
  };
}

export interface UserProfile {
  id: string;
  role: string;
  icon: string;
  description: string;
  typicalConstraint: string;
  recommendedMode: RadioMode;
  defaultBattery: number;
}

export interface ThreatMitigation {
  id: string;
  attackName: string;
  vector: string;
  mitigationAgent: 'Scout' | 'Guardian' | 'Hunter';
  status: 'MITIGATED' | 'SCANNING' | 'ATTACK_ATTEMPT';
  technicalRule: string;
}

export interface DBRecord {
  table: 'identity_keys' | 'ratchets' | 'spooled_frames';
  key: string;
  value: string;
  updatedAt: string;
}

