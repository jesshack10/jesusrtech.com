import { describe, expect, test } from 'vitest';
import { videoEmbed } from './video';

describe('videoEmbed', () => {
  test('embeds YouTube with the no-cookie domain', () => {
    expect(videoEmbed('https://youtu.be/abc', 'youtube')).toEqual({
      kind: 'iframe',
      src: 'https://www.youtube-nocookie.com/embed/abc',
    });
  });
  test('links out to Instagram reels instead of a broken iframe', () => {
    expect(videoEmbed('https://www.instagram.com/reel/x/', 'instagram')).toEqual({
      kind: 'link',
      href: 'https://www.instagram.com/reel/x/',
    });
  });
  test('links out to TikTok', () => {
    expect(videoEmbed('https://www.tiktok.com/@jesusrtech/video/1', 'tiktok').kind).toBe('link');
  });
  test('links out when a YouTube url has no recognisable id', () => {
    expect(videoEmbed('https://www.youtube.com/@jesusrtech', 'youtube').kind).toBe('link');
  });
});
