// LocalStorage helpers

export const storage = {
  getDisplayName: (): string | null => {
    return localStorage.getItem('displayName');
  },

  setDisplayName: (name: string): void => {
    localStorage.setItem('displayName', name);
  },

  getHostKey: (roomCode: string): string | null => {
    return localStorage.getItem(`hostKey_${roomCode}`);
  },

  setHostKey: (roomCode: string, hostKey: string): void => {
    localStorage.setItem(`hostKey_${roomCode}`, hostKey);
  },

  isHost: (roomCode: string): boolean => {
    return localStorage.getItem(`hostKey_${roomCode}`) !== null;
  },
};
