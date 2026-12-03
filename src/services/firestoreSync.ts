import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { INITIAL_MOMENTS, INITIAL_TIME_BLOCKS, INITIAL_VIDEOS } from '../data/defaultSchedule';
import { BondingMoment, SavedVideoItem, TimeBlock, ToddlerActivity } from '../types';

function clampStr(val: string, max: number): string {
  return val.trim().slice(0, max);
}

function sanitizeId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
}

function buildTimeBlockPayload(uid: string, block: TimeBlock) {
  const payload: Record<string, unknown> = {
    ownerId: uid,
    day: block.day,
    title: clampStr(block.title, 140) || 'Untitled Block',
    category: block.category,
    startMinutes: Math.max(0, Math.min(1439, Math.round(block.startMinutes))),
    endMinutes: Math.max(1, Math.min(1440, Math.round(block.endMinutes))),
    completed: Boolean(block.completed),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (block.notes && block.notes.trim()) {
    payload.notes = clampStr(block.notes, 400);
  }
  if (block.linkedActivityId && block.linkedActivityId.trim()) {
    payload.linkedActivityId = sanitizeId(block.linkedActivityId);
  }
  return payload;
}

function buildMomentPayload(uid: string, moment: BondingMoment) {
  const payload: Record<string, unknown> = {
    ownerId: uid,
    dateISO: clampStr(moment.dateISO, 20) || '2026-12-03',
    dayLabel: clampStr(moment.dayLabel, 60) || 'Today',
    activityTitle: clampStr(moment.activityTitle, 140) || 'Bonding Moment',
    durationMinutes: Math.max(1, Math.min(360, Math.round(moment.durationMinutes))),
    note: clampStr(moment.note, 600) || 'Shared connection time.',
    mood: moment.mood,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (moment.linkedActivityId && moment.linkedActivityId.trim()) {
    payload.linkedActivityId = sanitizeId(moment.linkedActivityId);
  }
  return payload;
}

function buildCustomActivityPayload(uid: string, activity: ToddlerActivity) {
  const supplies = activity.supplies
    .map((s) => clampStr(s, 120))
    .filter(Boolean)
    .slice(0, 15);
  const steps = activity.steps
    .map((s) => clampStr(s, 300))
    .filter(Boolean)
    .slice(0, 10);

  const payload: Record<string, unknown> = {
    ownerId: uid,
    title: clampStr(activity.title, 120) || 'Custom Activity',
    category: activity.category,
    durationMinutes: Math.max(5, Math.min(120, Math.round(activity.durationMinutes))),
    prepMinutes: Math.max(0, Math.min(30, Math.round(activity.prepMinutes))),
    energyLevel: activity.energyLevel,
    playMode: activity.playMode,
    skillFocus: clampStr(activity.skillFocus, 120),
    summary: clampStr(activity.summary, 500) || 'Custom toddler activity.',
    supplies,
    steps: steps.length > 0 ? steps : ['Play together at his pace.'],
    connectionPrompt: clampStr(activity.connectionPrompt, 300),
    whyHeLovesIt: clampStr(activity.whyHeLovesIt, 300),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (activity.imageUrl && activity.imageUrl.trim()) {
    payload.imageUrl = clampStr(activity.imageUrl, 300);
  }
  return payload;
}

function buildVideoPayload(uid: string, video: SavedVideoItem) {
  return {
    ownerId: uid,
    title: clampStr(video.title, 140) || 'Saved Video',
    url: clampStr(video.url, 500),
    skillTag: clampStr(video.skillTag, 120),
    durationLabel: clampStr(video.durationLabel, 40) || 'Co-view',
    coViewPrompt: clampStr(video.coViewPrompt, 300),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export async function ensureWorkspaceSeeded(uid: string): Promise<void> {
  const workspacePath = `workspaces/${uid}`;
  const workspaceRef = doc(db, 'workspaces', uid);

  try {
    const snap = await getDoc(workspaceRef);
    if (snap.exists()) return;

    const batch = writeBatch(db);
    batch.set(workspaceRef, {
      ownerId: uid,
      favoriteActivityIds: ['pom-pom-pouring', 'cardboard-car-ramp', 'picture-walk-story'],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    for (const blk of INITIAL_TIME_BLOCKS) {
      const id = sanitizeId(blk.id);
      batch.set(doc(db, 'workspaces', uid, 'blocks', id), buildTimeBlockPayload(uid, blk));
    }

    for (const mom of INITIAL_MOMENTS) {
      const id = sanitizeId(mom.id);
      batch.set(doc(db, 'workspaces', uid, 'moments', id), buildMomentPayload(uid, mom));
    }

    for (const vid of INITIAL_VIDEOS) {
      const id = sanitizeId(vid.id);
      batch.set(doc(db, 'workspaces', uid, 'videos', id), buildVideoPayload(uid, vid));
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, workspacePath);
  }
}

export function subscribeWorkspaceData(
  uid: string,
  callbacks: {
    onFavorites: (ids: string[]) => void;
    onBlocks: (blocks: TimeBlock[]) => void;
    onMoments: (moments: BondingMoment[]) => void;
    onCustomActivities: (activities: ToddlerActivity[]) => void;
    onVideos: (videos: SavedVideoItem[]) => void;
    onError: (message: string) => void;
  }
): () => void {
  const workspacePath = `workspaces/${uid}`;
  const blocksPath = `workspaces/${uid}/blocks`;
  const momentsPath = `workspaces/${uid}/moments`;
  const customPath = `workspaces/${uid}/customActivities`;
  const videosPath = `workspaces/${uid}/videos`;

  const unsubWorkspace = onSnapshot(
    doc(db, 'workspaces', uid),
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (Array.isArray(data.favoriteActivityIds)) {
          callbacks.onFavorites(data.favoriteActivityIds);
        }
      }
    },
    (error) => {
      callbacks.onError('Could not sync saved favorites.');
      handleFirestoreError(error, OperationType.GET, workspacePath);
    }
  );

  const unsubBlocks = onSnapshot(
    query(collection(db, 'workspaces', uid, 'blocks'), where('ownerId', '==', uid)),
    (snap) => {
      const list: TimeBlock[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          day: data.day,
          title: data.title,
          category: data.category,
          startMinutes: data.startMinutes,
          endMinutes: data.endMinutes,
          completed: Boolean(data.completed),
          notes: data.notes,
          linkedActivityId: data.linkedActivityId,
        };
      });
      callbacks.onBlocks(list);
    },
    (error) => {
      callbacks.onError('Could not sync schedule blocks.');
      handleFirestoreError(error, OperationType.LIST, blocksPath);
    }
  );

  const unsubMoments = onSnapshot(
    query(collection(db, 'workspaces', uid, 'moments'), where('ownerId', '==', uid)),
    (snap) => {
      const list: BondingMoment[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          dateISO: data.dateISO,
          dayLabel: data.dayLabel,
          activityTitle: data.activityTitle,
          linkedActivityId: data.linkedActivityId,
          durationMinutes: data.durationMinutes,
          note: data.note,
          mood: data.mood,
        };
      });
      list.sort((a, b) => b.dateISO.localeCompare(a.dateISO));
      callbacks.onMoments(list);
    },
    (error) => {
      callbacks.onError('Could not sync bonding moments.');
      handleFirestoreError(error, OperationType.LIST, momentsPath);
    }
  );

  const unsubCustom = onSnapshot(
    query(collection(db, 'workspaces', uid, 'customActivities'), where('ownerId', '==', uid)),
    (snap) => {
      const list: ToddlerActivity[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: data.title,
          category: data.category,
          durationMinutes: data.durationMinutes,
          prepMinutes: data.prepMinutes,
          energyLevel: data.energyLevel,
          playMode: data.playMode,
          skillFocus: data.skillFocus,
          summary: data.summary,
          supplies: data.supplies || [],
          steps: data.steps || [],
          connectionPrompt: data.connectionPrompt,
          whyHeLovesIt: data.whyHeLovesIt,
          imageUrl: data.imageUrl,
        };
      });
      callbacks.onCustomActivities(list);
    },
    (error) => {
      callbacks.onError('Could not sync custom activities.');
      handleFirestoreError(error, OperationType.LIST, customPath);
    }
  );

  const unsubVideos = onSnapshot(
    query(collection(db, 'workspaces', uid, 'videos'), where('ownerId', '==', uid)),
    (snap) => {
      const list: SavedVideoItem[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: data.title,
          url: data.url,
          skillTag: data.skillTag,
          durationLabel: data.durationLabel,
          coViewPrompt: data.coViewPrompt,
        };
      });
      callbacks.onVideos(list);
    },
    (error) => {
      callbacks.onError('Could not sync saved videos.');
      handleFirestoreError(error, OperationType.LIST, videosPath);
    }
  );

  return () => {
    unsubWorkspace();
    unsubBlocks();
    unsubMoments();
    unsubCustom();
    unsubVideos();
  };
}

export async function createTimeBlockFs(uid: string, block: TimeBlock): Promise<void> {
  const id = sanitizeId(block.id);
  const path = `workspaces/${uid}/blocks/${id}`;
  try {
    await setDoc(doc(db, 'workspaces', uid, 'blocks', id), buildTimeBlockPayload(uid, block));
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTimeBlockFs(uid: string, block: TimeBlock): Promise<void> {
  const id = sanitizeId(block.id);
  const path = `workspaces/${uid}/blocks/${id}`;
  const updatePayload: Record<string, unknown> = {
    day: block.day,
    title: clampStr(block.title, 140) || 'Untitled Block',
    category: block.category,
    startMinutes: Math.max(0, Math.min(1439, Math.round(block.startMinutes))),
    endMinutes: Math.max(1, Math.min(1440, Math.round(block.endMinutes))),
    completed: Boolean(block.completed),
    updatedAt: serverTimestamp(),
  };
  if (block.notes && block.notes.trim()) {
    updatePayload.notes = clampStr(block.notes, 400);
  }
  if (block.linkedActivityId && block.linkedActivityId.trim()) {
    updatePayload.linkedActivityId = sanitizeId(block.linkedActivityId);
  }
  try {
    await updateDoc(doc(db, 'workspaces', uid, 'blocks', id), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTimeBlockFs(uid: string, blockId: string): Promise<void> {
  const id = sanitizeId(blockId);
  const path = `workspaces/${uid}/blocks/${id}`;
  try {
    await deleteDoc(doc(db, 'workspaces', uid, 'blocks', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function replaceDayBlocksFs(
  uid: string,
  oldBlockIds: string[],
  newBlocks: TimeBlock[]
): Promise<void> {
  const path = `workspaces/${uid}/blocks`;
  try {
    const batch = writeBatch(db);
    for (const oldId of oldBlockIds) {
      batch.delete(doc(db, 'workspaces', uid, 'blocks', sanitizeId(oldId)));
    }
    for (const blk of newBlocks) {
      batch.set(doc(db, 'workspaces', uid, 'blocks', sanitizeId(blk.id)), buildTimeBlockPayload(uid, blk));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateFavoritesFs(uid: string, favoriteIds: string[]): Promise<void> {
  const path = `workspaces/${uid}`;
  const bounded = favoriteIds.map(sanitizeId).filter(Boolean).slice(0, 60);
  try {
    await updateDoc(doc(db, 'workspaces', uid), {
      favoriteActivityIds: bounded,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addMomentFs(uid: string, moment: BondingMoment): Promise<void> {
  const id = sanitizeId(moment.id);
  const path = `workspaces/${uid}/moments/${id}`;
  try {
    await setDoc(doc(db, 'workspaces', uid, 'moments', id), buildMomentPayload(uid, moment));
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteMomentFs(uid: string, momentId: string): Promise<void> {
  const id = sanitizeId(momentId);
  const path = `workspaces/${uid}/moments/${id}`;
  try {
    await deleteDoc(doc(db, 'workspaces', uid, 'moments', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function addCustomActivityFs(uid: string, activity: ToddlerActivity): Promise<void> {
  const id = sanitizeId(activity.id);
  const path = `workspaces/${uid}/customActivities/${id}`;
  try {
    await setDoc(
      doc(db, 'workspaces', uid, 'customActivities', id),
      buildCustomActivityPayload(uid, activity)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function addVideoFs(uid: string, video: SavedVideoItem): Promise<void> {
  const id = sanitizeId(video.id);
  const path = `workspaces/${uid}/videos/${id}`;
  try {
    await setDoc(doc(db, 'workspaces', uid, 'videos', id), buildVideoPayload(uid, video));
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteVideoFs(uid: string, videoId: string): Promise<void> {
  const id = sanitizeId(videoId);
  const path = `workspaces/${uid}/videos/${id}`;
  try {
    await deleteDoc(doc(db, 'workspaces', uid, 'videos', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
