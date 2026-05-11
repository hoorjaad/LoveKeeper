import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  deleteDoc,
  onSnapshot,
  Timestamp,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { Project, Character, Location, Relationship } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const storage = {
  getProjects: async (): Promise<Project[]> => {
    if (!auth.currentUser) return [];
    const path = 'projects';
    try {
      const q = query(collection(db, path), where("ownerId", "==", auth.currentUser.uid));
      const snapshot = await getDocs(q);
      const projects: Project[] = [];
      
      for (const d of snapshot.docs) {
        const data = d.data();
        // Subcollections need to be fetched separately or we restructure.
        // For simplicity in this app, we'll fetch them on demand in ProjectView,
        // but here we just return the basics.
        projects.push({
          id: d.id,
          title: data.title,
          description: data.description,
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : (typeof data.updatedAt === 'number' ? data.updatedAt : Date.now()),
          characters: [],
          locations: [],
          relationships: []
        });
      }
      return projects;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  saveProject: async (project: Project) => {
    if (!auth.currentUser) return;
    const path = `projects/${project.id}`;
    try {
      await setDoc(doc(db, 'projects', project.id), {
        title: project.title,
        description: project.description,
        ownerId: auth.currentUser.uid,
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  getProject: async (id: string): Promise<Project | null> => {
    if (!auth.currentUser) return null;
    const path = `projects/${id}`;
    try {
      const docSnap = await getDoc(doc(db, 'projects', id));
      if (!docSnap.exists()) return null;
      
      const data = docSnap.data();
      
      // Fetch subcollections
      const charSnap = await getDocs(collection(db, 'projects', id, 'characters'));
      const locSnap = await getDocs(collection(db, 'projects', id, 'locations'));
      const relSnap = await getDocs(collection(db, 'projects', id, 'relationships'));
      
      return {
        id: docSnap.id,
        title: data.title,
        description: data.description,
        updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : (typeof data.updatedAt === 'number' ? data.updatedAt : Date.now()),
        characters: charSnap.docs.map(d => ({ id: d.id, ...d.data() } as Character)),
        locations: locSnap.docs.map(d => ({ id: d.id, ...d.data() } as Location)),
        relationships: relSnap.docs.map(d => ({ id: d.id, ...d.data() } as Relationship))
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
      return null;
    }
  },

  deleteProject: async (id: string) => {
    if (!auth.currentUser) return;
    const path = `projects/${id}`;
    try {
      await deleteDoc(doc(db, 'projects', id));
      // Subcollections are not auto-deleted in Firestore client SDK, usually requires cloud function
      // but for this app we'll assume basic deletion.
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // Helper for subcollection updates
  saveCharacter: async (projectId: string, character: Character) => {
    const path = `projects/${projectId}/characters/${character.id}`;
    try {
      const { id, ...data } = character;
      await setDoc(doc(db, 'projects', projectId, 'characters', character.id), data, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  saveLocation: async (projectId: string, location: Location) => {
    const path = `projects/${projectId}/locations/${location.id}`;
    try {
      const { id, ...data } = location;
      await setDoc(doc(db, 'projects', projectId, 'locations', location.id), data, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  saveRelationship: async (projectId: string, relationship: Relationship) => {
    const path = `projects/${projectId}/relationships/${relationship.id}`;
    try {
      const { id, ...data } = relationship;
      await setDoc(doc(db, 'projects', projectId, 'relationships', relationship.id), data, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
};
