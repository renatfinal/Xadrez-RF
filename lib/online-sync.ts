import { db } from './firebase';
import { 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  collection, 
  query, 
  where, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { OnlineRoom } from '@/types/chess';

export interface ActiveUser {
  id: string;
  name: string;
  status: 'available' | 'in_game';
  lastSeen: number;
}

export interface GameChallenge {
  id: string;
  fromId: string;
  fromName: string;
  toId: string;
  roomId: string;
  status: 'pending' | 'accepted' | 'declined';
}

// Presence heartbeat in Firestore
export async function updateFirestorePresence(userId: string, name: string) {
  try {
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, {
      id: userId,
      name,
      status: 'available',
      lastSeen: Date.now(),
    }, { merge: true });
  } catch {
    // ignore
  }
}

export async function fetchActiveUsers(myId: string): Promise<ActiveUser[]> {
  try {
    const now = Date.now();
    const querySnapshot = await getDocs(collection(db, 'users'));
    const users: ActiveUser[] = [];
    querySnapshot.forEach((d) => {
      const data = d.data() as ActiveUser;
      if (data.id !== myId && now - data.lastSeen < 15000) {
        users.push(data);
      }
    });
    return users;
  } catch {
    return [];
  }
}

// Room management
export async function createFirestoreRoom(roomId: string, hostName: string, guestName?: string) {
  try {
    const roomRef = doc(db, 'rooms', roomId);
    await setDoc(roomRef, {
      id: roomId,
      hostName,
      guestName: guestName || '',
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      turn: 'w',
      status: 'waiting',
      lastUpdated: Date.now(),
    });
  } catch {
    // ignore
  }
}

export async function getFirestoreRoom(roomId: string): Promise<OnlineRoom | null> {
  try {
    const snap = await getDoc(doc(db, 'rooms', roomId));
    if (snap.exists()) {
      return snap.data() as OnlineRoom;
    }
    return null;
  } catch {
    return null;
  }
}

export async function updateFirestoreRoomFen(roomId: string, fen: string, turn: 'w' | 'b') {
  try {
    await updateDoc(doc(db, 'rooms', roomId), {
      fen,
      turn,
      lastUpdated: Date.now(),
    });
  } catch {
    // ignore
  }
}

export function subscribeFirestoreRoom(roomId: string, callback: (room: OnlineRoom) => void) {
  return onSnapshot(doc(db, 'rooms', roomId), (snap) => {
    if (snap.exists()) {
      callback(snap.data() as OnlineRoom);
    }
  });
}

// Challenges management
export async function sendFirestoreChallenge(challenge: GameChallenge) {
  try {
    await setDoc(doc(db, 'challenges', challenge.id), challenge);
  } catch {
    // ignore
  }
}

export async function updateChallengeStatus(challengeId: string, status: 'accepted' | 'declined') {
  try {
    await updateDoc(doc(db, 'challenges', challengeId), { status });
  } catch {
    // ignore
  }
}

export function subscribeFirestoreChallenges(myId: string, callback: (challenges: GameChallenge[]) => void) {
  return onSnapshot(collection(db, 'challenges'), (snapshot) => {
    const challenges: GameChallenge[] = [];
    snapshot.forEach(doc => {
      const data = doc.data() as GameChallenge;
      if (data.toId === myId || data.fromId === myId) {
        challenges.push(data);
      }
    });
    callback(challenges);
  });
}

// Chat management
export async function sendFirestoreChatMessage(roomId: string, messages: unknown[]) {
  try {
    await setDoc(doc(db, 'chats', roomId), { roomId, messages }, { merge: true });
  } catch {
    // ignore
  }
}

export function subscribeFirestoreChat(roomId: string, callback: (messages: unknown[]) => void) {
  return onSnapshot(doc(db, 'chats', roomId), (snap) => {
    if (snap.exists()) {
      const data = snap.data();
      if (data && data.messages) {
        callback(data.messages);
      }
    }
  });
}
