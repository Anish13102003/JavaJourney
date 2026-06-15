import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const DEFAULT_USERS = [
  { username: "java_wizard", email: "wizard@java.dev", password: "pass123", role: "Student", xp: 450, badges: ["Hello Java", "Logic Master", "Compiler Explorer"] },
  { username: "code_ninja", email: "ninja@code.dev", password: "pass123", role: "Student", xp: 320, badges: ["Hello Java", "Logic Master"] },
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [progress, setProgress] = useState({
    completedLessons: [],
    completedChallenges: [],
    xp: 0,
    badges: []
  });

  // 1. Initial Load from LocalStorage
  useEffect(() => {
    const storedUsers = localStorage.getItem("jj_users");
    if (storedUsers) {
      setUsersList(JSON.parse(storedUsers));
    } else {
      localStorage.setItem("jj_users", JSON.stringify(DEFAULT_USERS));
      setUsersList(DEFAULT_USERS);
    }

    const sessionUser = localStorage.getItem("jj_session");
    if (sessionUser) {
      const parsedUser = JSON.parse(sessionUser);
      setUser(parsedUser);
      
      const userProgress = localStorage.getItem(`jj_progress_${parsedUser.username}`);
      if (userProgress) {
        setProgress(JSON.parse(userProgress));
      } else {
        const initialProgress = {
          completedLessons: [],
          completedChallenges: [],
          xp: 0,
          badges: []
        };
        localStorage.setItem(`jj_progress_${parsedUser.username}`, JSON.stringify(initialProgress));
        setProgress(initialProgress);
      }
    }
  }, []);

  // 2. Authentication Functions
  const login = (emailOrUsername, password) => {
    const existingUsers = JSON.parse(localStorage.getItem("jj_users") || "[]");
    const foundUser = existingUsers.find(
      u => (u.email?.toLowerCase() === emailOrUsername.toLowerCase() || 
            u.username?.toLowerCase() === emailOrUsername.toLowerCase())
    );

    if (!foundUser) {
      return { success: false, message: "No account found with that email or username." };
    }

    if (foundUser.password !== password) {
      return { success: false, message: "Incorrect password. Please try again." };
    }

    localStorage.setItem("jj_session", JSON.stringify(foundUser));
    setUser(foundUser);

    const userProgress = localStorage.getItem(`jj_progress_${foundUser.username}`);
    if (userProgress) {
      setProgress(JSON.parse(userProgress));
    } else {
      const initialProgress = {
        completedLessons: [],
        completedChallenges: [],
        xp: foundUser.xp || 0,
        badges: foundUser.badges || []
      };
      localStorage.setItem(`jj_progress_${foundUser.username}`, JSON.stringify(initialProgress));
      setProgress(initialProgress);
    }
    return { success: true, user: foundUser };
  };

  const register = (username, email, password) => {
    const existingUsers = JSON.parse(localStorage.getItem("jj_users") || "[]");
    
    if (existingUsers.some(u => u.username?.toLowerCase() === username.toLowerCase())) {
      return { success: false, message: "Username already taken." };
    }
    if (existingUsers.some(u => u.email?.toLowerCase() === email.toLowerCase())) {
      return { success: false, message: "Email already registered." };
    }

    const newUser = { username, email, password, role: "Student", xp: 0, badges: [] };
    const updatedList = [...existingUsers, newUser];
    localStorage.setItem("jj_users", JSON.stringify(updatedList));
    setUsersList(updatedList);

    const initialProgress = {
      completedLessons: [],
      completedChallenges: [],
      xp: 0,
      badges: []
    };
    localStorage.setItem(`jj_progress_${username}`, JSON.stringify(initialProgress));

    return { success: true, user: newUser };
  };

  const logout = () => {
    localStorage.removeItem("jj_session");
    setUser(null);
    setProgress({
      completedLessons: [],
      completedChallenges: [],
      xp: 0,
      badges: []
    });
  };

  // 3. Profile Update Functions
  const updateProfile = (newUsername, newEmail) => {
    if (!user) return { success: false, message: "Not logged in." };

    const existingUsers = JSON.parse(localStorage.getItem("jj_users") || "[]");

    // Check unique username (exclude current user)
    if (newUsername.toLowerCase() !== user.username?.toLowerCase()) {
      if (existingUsers.some(u => u.username?.toLowerCase() === newUsername.toLowerCase())) {
        return { success: false, message: "Username already taken by another user." };
      }
    }

    // Check unique email (exclude current user)
    if (newEmail.toLowerCase() !== user.email?.toLowerCase()) {
      if (existingUsers.some(u => u.email?.toLowerCase() === newEmail.toLowerCase())) {
        return { success: false, message: "Email already used by another account." };
      }
    }

    const oldUsername = user.username;

    // Update user in list
    const updatedUsers = existingUsers.map(u => {
      if (u.username?.toLowerCase() === oldUsername.toLowerCase()) {
        return { ...u, username: newUsername, email: newEmail };
      }
      return u;
    });

    localStorage.setItem("jj_users", JSON.stringify(updatedUsers));
    setUsersList(updatedUsers);

    // Migrate progress if username changed
    if (newUsername !== oldUsername) {
      const oldProgress = localStorage.getItem(`jj_progress_${oldUsername}`);
      if (oldProgress) {
        localStorage.setItem(`jj_progress_${newUsername}`, oldProgress);
        localStorage.removeItem(`jj_progress_${oldUsername}`);
      }
    }

    const updatedUser = { ...user, username: newUsername, email: newEmail };
    localStorage.setItem("jj_session", JSON.stringify(updatedUser));
    setUser(updatedUser);

    return { success: true, message: "Profile updated successfully!" };
  };

  const changePassword = (currentPassword, newPassword) => {
    if (!user) return { success: false, message: "Not logged in." };

    if (user.password !== currentPassword) {
      return { success: false, message: "Current password is incorrect." };
    }

    const existingUsers = JSON.parse(localStorage.getItem("jj_users") || "[]");
    const updatedUsers = existingUsers.map(u => {
      if (u.username?.toLowerCase() === user.username?.toLowerCase()) {
        return { ...u, password: newPassword };
      }
      return u;
    });

    localStorage.setItem("jj_users", JSON.stringify(updatedUsers));
    setUsersList(updatedUsers);

    const updatedUser = { ...user, password: newPassword };
    localStorage.setItem("jj_session", JSON.stringify(updatedUser));
    setUser(updatedUser);

    return { success: true, message: "Password changed successfully!" };
  };

  // 4. Authorization Utility
  const hasRole = (allowedRoles) => {
    if (!user) return false;
    return allowedRoles.includes(user.role);
  };

  // 5. Progress and Badge Functions
  const addXP = (amount) => {
    if (!user) return;
    setProgress(prev => {
      const newXP = prev.xp + amount;
      const updated = { ...prev, xp: newXP };
      
      checkAndAddBadges(updated, newXP);
      
      localStorage.setItem(`jj_progress_${user.username}`, JSON.stringify(updated));
      updateLeaderboard(user.username, newXP, updated.badges);
      return updated;
    });
  };

  const checkAndAddBadges = (progressObj, xpVal) => {
    const newBadges = [...progressObj.badges];
    const lessons = progressObj.completedLessons;
    const challenges = progressObj.completedChallenges;

    // ── XP milestone badges ──
    if (xpVal >= 50   && !newBadges.includes("First Steps"))       newBadges.push("First Steps");
    if (xpVal >= 200  && !newBadges.includes("Junior Coder"))      newBadges.push("Junior Coder");
    if (xpVal >= 500  && !newBadges.includes("Intermediate Dev"))  newBadges.push("Intermediate Dev");
    if (xpVal >= 900  && !newBadges.includes("Polyglot Coder"))    newBadges.push("Polyglot Coder");
    if (xpVal >= 1500 && !newBadges.includes("Java Guru"))         newBadges.push("Java Guru");
    if (xpVal >= 2500 && !newBadges.includes("Code Wizard"))       newBadges.push("Code Wizard");

    // ── Lesson-specific badges ──
    if (lessons.includes("basics-1") && !newBadges.includes("Hello Java"))
      newBadges.push("Hello Java");
    if (lessons.includes("control-flow-1") && lessons.includes("control-flow-2") && !newBadges.includes("Logic Master"))
      newBadges.push("Logic Master");
    if ((lessons.includes("oop-1") || lessons.includes("oop-2") || lessons.includes("oop-3")) && !newBadges.includes("Class Architect"))
      newBadges.push("Class Architect");
    if (lessons.includes("oop-3") && !newBadges.includes("Polymorphist"))
      newBadges.push("Polymorphist");
    if ((lessons.includes("collections-1") || lessons.includes("collections-2")) && !newBadges.includes("Data Collector"))
      newBadges.push("Data Collector");
    if (lessons.includes("recursion-1") && !newBadges.includes("Recursive Thinker"))
      newBadges.push("Recursive Thinker");
    if (lessons.includes("generics-lambdas") && !newBadges.includes("Lambda Sage"))
      newBadges.push("Lambda Sage");
    if (lessons.includes("exceptions-1") && !newBadges.includes("Error Handler"))
      newBadges.push("Error Handler");
    if (lessons.includes("arrays-1") && !newBadges.includes("Array Wrangler"))
      newBadges.push("Array Wrangler");

    // ── Challenge completion badges ──
    if (challenges.length >= 1  && !newBadges.includes("First Challenge"))   newBadges.push("First Challenge");
    if (challenges.length >= 3  && !newBadges.includes("Compiler Explorer")) newBadges.push("Compiler Explorer");
    if (challenges.length >= 7  && !newBadges.includes("Problem Solver"))    newBadges.push("Problem Solver");
    if (challenges.length >= 12 && !newBadges.includes("Challenge Master")) newBadges.push("Challenge Master");
    if (challenges.length >= 17 && !newBadges.includes("Full Completionist")) newBadges.push("Full Completionist");

    // ── Lesson count badges ──
    if (lessons.length >= 5  && !newBadges.includes("Diligent Learner"))   newBadges.push("Diligent Learner");
    if (lessons.length >= 10 && !newBadges.includes("Curriculum Finisher")) newBadges.push("Curriculum Finisher");
    if (lessons.length >= 17 && !newBadges.includes("Grand Scholar"))       newBadges.push("Grand Scholar");

    progressObj.badges = newBadges;
  };

  const completeLesson = (lessonId, xpGiven = 50) => {
    if (!user) return;
    setProgress(prev => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      const updatedLessons = [...prev.completedLessons, lessonId];
      const newXP = prev.xp + xpGiven;
      const updated = { ...prev, completedLessons: updatedLessons, xp: newXP };
      
      checkAndAddBadges(updated, newXP);

      localStorage.setItem(`jj_progress_${user.username}`, JSON.stringify(updated));
      updateLeaderboard(user.username, newXP, updated.badges);
      return updated;
    });
  };

  const completeChallenge = (challengeId, xpGiven = 50) => {
    if (!user) return;
    setProgress(prev => {
      const alreadyDone = prev.completedChallenges.includes(challengeId);
      const updatedChallenges = alreadyDone ? prev.completedChallenges : [...prev.completedChallenges, challengeId];
      const newXP = alreadyDone ? prev.xp : prev.xp + xpGiven;
      const updated = { ...prev, completedChallenges: updatedChallenges, xp: newXP };

      checkAndAddBadges(updated, newXP);

      localStorage.setItem(`jj_progress_${user.username}`, JSON.stringify(updated));
      updateLeaderboard(user.username, newXP, updated.badges);
      return updated;
    });
  };

  const updateLeaderboard = (username, xpVal, badgesList) => {
    const existingUsers = JSON.parse(localStorage.getItem("jj_users") || "[]");
    const userIndex = existingUsers.findIndex(u => u.username?.toLowerCase() === username.toLowerCase());
    
    if (userIndex !== -1) {
      existingUsers[userIndex].xp = xpVal;
      existingUsers[userIndex].badges = badgesList;
    } else {
      existingUsers.push({ username, role: user?.role || "Student", xp: xpVal, badges: badgesList });
    }
    
    localStorage.setItem("jj_users", JSON.stringify(existingUsers));
    setUsersList(existingUsers);
  };

  // 6. Get Combined Leaderboard
  const getLeaderboard = () => {
    const list = [...usersList];
    return list.sort((a, b) => b.xp - a.xp);
  };

  return (
    <AuthContext.Provider value={{
      user,
      progress,
      login,
      register,
      logout,
      hasRole,
      updateProfile,
      changePassword,
      completeLesson,
      completeChallenge,
      addXP,
      getLeaderboard
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
