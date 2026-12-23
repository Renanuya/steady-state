export interface MediaActions {
  play(): void;
  pause(): void;
  previoustrack(): void;
  nexttrack(): void;
}

export function bindMediaSession(actions: MediaActions) {
  if (!('mediaSession' in navigator)) return;
  for (const [name, action] of Object.entries(actions)) {
    try {
      navigator.mediaSession.setActionHandler(name as MediaSessionAction, () => action());
    } catch {
      // Browsers may support only some of the actions.
    }
  }
}

export function describeMedia(title: string, artist: string, playing: boolean) {
  if (!('mediaSession' in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({ title, artist });
  navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
}
