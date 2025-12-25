export function generateUserId(): string {
  return 'user_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export function getUserId(): string {
  let userId = localStorage.getItem('adaptlearn_userId');
  
  if (!userId) {
    userId = generateUserId();
    localStorage.setItem('adaptlearn_userId', userId);
  }
  
  return userId;
}

export function resetUserId(): string {
  const newUserId = generateUserId();
  localStorage.setItem('adaptlearn_userId', newUserId);
  return newUserId;
}
