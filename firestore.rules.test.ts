import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { readFileSync } from 'node:fs';
import { serverTimestamp, doc, getDoc, setDoc, updateDoc, collection, getDocs, query, where } from 'firebase/firestore';

let testEnv: RulesTestEnvironment;

export async function runSecurityRulesTests() {
  testEnv = await initializeTestEnvironment({
    projectId: 'digital-muslim-assistant-test',
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
    },
  });

  const aliceCtx = testEnv.authenticatedContext('alice_uid', {
    email: 'alice@example.com',
    email_verified: true,
  });
  const bobCtx = testEnv.authenticatedContext('bob_uid', {
    email: 'bob@example.com',
    email_verified: true,
  });
  const unverifiedCtx = testEnv.authenticatedContext('alice_uid', {
    email: 'alice@example.com',
    email_verified: false,
  });

  const aliceDb = aliceCtx.firestore();
  const bobDb = bobCtx.firestore();
  const unverifiedDb = unverifiedCtx.firestore();

  // Dirty Dozen #4: Unverified email cannot write
  await assertFails(
    setDoc(doc(unverifiedDb, 'users', 'alice_uid'), {
      uid: 'alice_uid',
      displayName: 'Alice',
      dailyGoalMinutes: 180,
      breakIntervalMinutes: 25,
      darkMode: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );

  // Dirty Dozen #5: Shadow field injection blocked
  await assertFails(
    setDoc(doc(aliceDb, 'users', 'alice_uid'), {
      uid: 'alice_uid',
      displayName: 'Alice',
      dailyGoalMinutes: 180,
      breakIntervalMinutes: 25,
      darkMode: false,
      isAdmin: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );

  // Dirty Dozen #7: Orphan subcollection write before parent user exists
  await assertFails(
    setDoc(doc(aliceDb, 'users', 'alice_uid', 'screenEntries', 'entry_1'), {
      id: 'entry_1',
      ownerId: 'alice_uid',
      date: '2026-12-13',
      category: 'Quran & Learning',
      minutes: 30,
      note: 'Tafsir',
      createdAt: serverTimestamp(),
    })
  );

  // Valid parent creation
  await assertSucceeds(
    setDoc(doc(aliceDb, 'users', 'alice_uid'), {
      uid: 'alice_uid',
      displayName: 'Alice',
      dailyGoalMinutes: 180,
      breakIntervalMinutes: 25,
      darkMode: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );

  // Dirty Dozen #1 & #2: Bob cannot read Alice's profile or private PII
  await assertFails(getDoc(doc(bobDb, 'users', 'alice_uid')));
  await assertFails(getDoc(doc(bobDb, 'users', 'alice_uid', 'private', 'info')));

  // Dirty Dozen #3: Bob cannot list Alice's screenEntries
  await assertFails(
    getDocs(query(collection(bobDb, 'users', 'alice_uid', 'screenEntries'), where('ownerId', '==', 'alice_uid')))
  );

  // Dirty Dozen #6: Owner UID spoofing blocked
  await assertFails(
    setDoc(doc(aliceDb, 'users', 'alice_uid', 'screenEntries', 'entry_spoof'), {
      id: 'entry_spoof',
      ownerId: 'bob_uid',
      date: '2026-12-13',
      category: 'Social Media',
      minutes: 20,
      note: 'Spoof',
      createdAt: serverTimestamp(),
    })
  );

  // Dirty Dozen #8: Invalid ID blocked
  await assertFails(
    setDoc(doc(aliceDb, 'users', 'alice_uid', 'screenEntries', 'bad$id'), {
      id: 'bad$id',
      ownerId: 'alice_uid',
      date: '2026-12-13',
      category: 'Social Media',
      minutes: 20,
      note: 'Bad ID',
      createdAt: serverTimestamp(),
    })
  );

  // Dirty Dozen #9: Backdated client timestamp blocked
  await assertFails(
    setDoc(doc(aliceDb, 'users', 'alice_uid', 'screenEntries', 'entry_past'), {
      id: 'entry_past',
      ownerId: 'alice_uid',
      date: '2026-12-13',
      category: 'Social Media',
      minutes: 20,
      note: 'Past timestamp',
      createdAt: new Date(2020, 0, 1),
    })
  );

  // Dirty Dozen #10 & #11: Immutable field & value poisoning on update blocked
  await assertFails(
    updateDoc(doc(aliceDb, 'users', 'alice_uid'), {
      uid: 'bob_uid',
      updatedAt: serverTimestamp(),
    })
  );
  await assertFails(
    updateDoc(doc(aliceDb, 'users', 'alice_uid'), {
      dailyGoalMinutes: 99999,
      updatedAt: serverTimestamp(),
    })
  );

  // Dirty Dozen #12: Challenge array invalid element type blocked
  await assertFails(
    setDoc(doc(aliceDb, 'users', 'alice_uid', 'challenges', 'ch_bad'), {
      id: 'ch_bad',
      ownerId: 'alice_uid',
      title: 'Test',
      description: 'Desc',
      islamicValue: 'Amanah',
      durationLabel: '30m',
      completedDates: [12345],
      isCustom: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );

  await testEnv.cleanup();
}
