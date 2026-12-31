// The ask contract as the page and the coach share it.
//
// Run with: node --test tests/coach-attachments.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import { isAskRequest, isAttachment, isAskResponse } from '../packages/contracts/index.js';

const photo = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ';
const frame = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ';

test('a question with photos and history is a valid ask', () => {
  assert.equal(
    isAskRequest({
      question: 'این بازی چیه؟',
      attachments: [{ kind: 'image', name: 'screen.jpg', data_url: photo, width: 1280, height: 720, status: 'ready' }],
      history: [{ question: 'قبلی', answer: 'جواب', game: 'Elden Ring' }],
      spoiler_free: true,
    }),
    true,
  );
});

test('a clip travels as its frames with their seconds and one clip entry', () => {
  assert.equal(
    isAskRequest({
      question: 'why did I die',
      attachments: [
        { kind: 'frame', name: 'clip.mp4', mime: 'image/jpeg', data_url: frame, timestamp: 12.5, duration: 30 },
        { kind: 'video', name: 'clip.mp4', mime: 'video/mp4', duration: 30, status: 'ready' },
      ],
    }),
    true,
  );
});

test('a file that failed keeps its place and its reason', () => {
  assert.equal(
    isAttachment({ kind: 'image', name: 'IMG_0001.HEIC', status: 'failed', error: 'HEIC could not be converted' }),
    true,
  );
  assert.equal(isAskRequest({
    question: 'این بازیه',
    attachments: [{ kind: 'image', name: 'IMG_0001.HEIC', status: 'failed', error: 'HEIC' }],
  }), true);
});

test('a frame must say which second it came from', () => {
  assert.equal(isAttachment({ kind: 'frame', name: 'clip.mp4', data_url: frame }), false);
  assert.equal(isAttachment({ kind: 'frame', name: 'clip.mp4', data_url: frame, timestamp: 3.25 }), true);
});

test('a picture that is not a data URL, or an unknown kind, is refused', () => {
  assert.equal(isAttachment({ kind: 'image', data_url: 'https://example.com/shot.jpg' }), false);
  assert.equal(isAttachment({ kind: 'photo', data_url: photo }), false);
  assert.equal(isAskRequest({ question: 'look', attachments: [{ kind: 'image', status: 'maybe' }] }), false);
});

test('the older single photo and a plain question still pass', () => {
  assert.equal(isAskRequest({ question: 'best settings for Valorant', image: photo }), true);
  assert.equal(isAskRequest({ question: 'how do I beat Malenia?' }), true);
  assert.equal(isAskRequest({ question: '' }), false);
});

test('too many files or turns are refused', () => {
  const many = Array.from({ length: 33 }, () => ({ kind: 'image', data_url: photo }));
  assert.equal(isAskRequest({ question: 'look', attachments: many }), false);
  const turns = Array.from({ length: 9 }, () => ({ question: 'q', answer: 'a' }));
  assert.equal(isAskRequest({ question: 'look', history: turns }), false);
});

test('the response carries what the coach really saw', () => {
  assert.equal(
    isAskResponse({
      ok: true,
      markdown: '## Elden Ring',
      media: { received: 1, images: 1, frames: 0, videos: 0, failed: 0, analyzed: true, errors: [] },
      intent: 'identify',
    }),
    true,
  );
});
