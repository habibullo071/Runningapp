import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

import Auth from './components/Auth';
import ProfileSetup from './components/ProfileSetup';
import ActivitySelect from './components/ActivitySelect';
import MapDashboard from './components/MapDashboard';
import WorkoutSummary from './components/WorkoutSummary';
import YourActivities from './components/YourActivities';

export default function App() {
  const [user, setUser] = useState(null);
  const [step, setStep] = useState('profile'); 
  const [loading, setLoading] = useState(false);
  
  const [selectedActivity, setSelectedActivity] = useState('Walking');
  const [workoutStats, setWorkoutStats] = useState(null);
  const [activitiesList, setActivitiesList] = useState([]);

  const [userData, setUserData] = useState({
    name: '',
    age: '',
    gender: 'male',
    height: '',
    weight: ''
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        try {
          const docRef = doc(db, 'users', currentUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setUserData(docSnap.data());
          }
        } catch (err) {
          console.error("Profilni yuklashda xatolik:", err);
        }
      } else {
        setUser(null);
      }
    });

    const savedActivities = localStorage.getItem('user_activities_history');
    if (savedActivities) {
      try {
        setActivitiesList(JSON.parse(savedActivities));
      } catch (e) {
        console.error("Tarixni o'qishda xatolik:", e);
      }
    }

    return () => unsubscribe();
  }, []);

  const handleSaveProfile = async () => {
    if (!user) {
      alert("Iltimos, avval ro'yxatdan o'ting!");
      return;
    }

    setLoading(true);
    try {
      await setDoc(doc(db, 'users', user.uid), userData, { merge: true });
      alert("Profil saqlandi!");
      setStep('activity');
    } catch (err) {
      console.error("Firestore Error:", err);
      alert("Xatolik: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectActivity = (actName) => {
    setSelectedActivity(actName);
    setStep('map');
  };

  // Mashg'ulot tugaganda ishlaydigan tayyor logika
  const handleFinishWorkout = (stats) => {
    const newActivityRecord = {
      ...stats,
      id: Date.now(),
      date: new Date().toISOString()
    };

    const updatedHistory = [newActivityRecord, ...activitiesList];
    setActivitiesList(updatedHistory);
    localStorage.setItem('user_activities_history', JSON.stringify(updatedHistory));

    setWorkoutStats(stats);
    setStep('summary'); // Summary sahifasiga o'tkazadi
  };

  const handleDeleteActivity = (id) => {
    const updatedHistory = activitiesList.filter(act => act.id !== id);
    setActivitiesList(updatedHistory);
    localStorage.setItem('user_activities_history', JSON.stringify(updatedHistory));
  };

  const handleGoHome = () => {
    setWorkoutStats(null);
    setStep('activity');
  };

  const handleLogout = async () => {
    await signOut(auth);
    setUserData({ name: '', age: '', gender: 'male', height: '', weight: '' });
    setStep('profile');
  };

  // ROUTING LOGIKASI

  if (!user) {
    return <Auth onLoginSuccess={() => setStep('profile')} />;
  }

  if (step === 'profile') {
    return (
      <ProfileSetup
        userData={userData}
        setUserData={setUserData}
        onSave={handleSaveProfile}
        onLogout={handleLogout}
        loading={loading}
      />
    );
  }

  if (step === 'history') {
    return (
      <YourActivities
        activities={activitiesList}
        onBack={() => setStep('activity')}
        onDeleteActivity={handleDeleteActivity}
      />
    );
  }

  // 1. Yangilangan Professional WorkoutSummary oynasi
  if (step === 'summary') {
    return (
      <WorkoutSummary
        summaryData={workoutStats}
        pathCoordinates={workoutStats?.pathCoordinates || []}
        onClose={handleGoHome}
      />
    );
  }

  if (step === 'map') {
    return (
      <MapDashboard
        selectedActivity={selectedActivity}
        userData={userData}
        onBack={() => setStep('activity')}
        onFinishWorkout={handleFinishWorkout}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <ActivitySelect
      userData={userData}
      onSelect={handleSelectActivity}
      onLogout={handleLogout}
      onOpenHistory={() => setStep('history')}
      activitiesCount={activitiesList.length}
    />
  );
}