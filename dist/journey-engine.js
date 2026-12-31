import { JOURNEY_INFO, JOURNEY_STOPS } from './journey-data.js';

export const JOURNEY_STORAGE_KEY = 'leonardo-da-vinci.discovery-journey.v1';
export const JOURNEY_SAVE_VERSION = 1;
const MAX_SECONDS = 365 * 24 * 60 * 60;
const STAGES = new Set(['visit', 'collect', 'read', 'question', 'answer', 'stopComplete', 'completed']);
const RESOLVED = new Set(['correct', 'revealed', 'skipped']);
const clone = value => JSON.parse(JSON.stringify(value));
const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const clampIndex = (value, length) => Math.min(Math.max(Math.trunc(finite(value)), 0), Math.max(0, length - 1));
const stringSet = value => new Set(Array.isArray(value) ? value.filter(item => typeof item === 'string') : []);
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function browserStorage() {
  try { return typeof globalThis.localStorage === 'object' ? globalThis.localStorage : null; }
  catch { return null; }
}

/**
 * Rendering-independent discovery progress. No scores, penalties or deadlines.
 * subscribe receives (snapshot, event); every successful transition is saved.
 * Collection proximity belongs to the caller; a matching zone visit is required.
 */
export class JourneyEngine {
  constructor({ data = JOURNEY_STOPS, storage = browserStorage(), storageKey = JOURNEY_STORAGE_KEY } = {}) {
    if (!Array.isArray(data) || !data.length) throw new Error('Journey needs at least one stop');
    this.data = data;
    this.storageKey = typeof storageKey === 'string' && storageKey.length ? storageKey : JOURNEY_STORAGE_KEY;
    this.storage = storage && typeof storage.getItem === 'function' && typeof storage.setItem === 'function' ? storage : null;
    this.listeners = new Set();
    this.saveError = null;
    this.storageStatus = this.storage ? 'ready' : 'unavailable';
    this._unsavedSeconds = 0;
    this._records = Object.create(null);
    this._validateData();
    this._state = this._fresh();
    this._load();
  }

  _validateData() {
    const stops = new Set(), questions = new Set();
    for (const stop of this.data) {
      if (!stop || typeof stop.id !== 'string' || stops.has(stop.id) || !Array.isArray(stop.zoneIds) || !stop.zoneIds.length || !Array.isArray(stop.questions) || !stop.questions.length) throw new Error('Invalid journey stop');
      stops.add(stop.id);
      for (const q of stop.questions) {
        if (!q || typeof q.id !== 'string' || questions.has(q.id) || !Array.isArray(q.choices) || q.choices.length !== 3) throw new Error('Invalid journey question');
        const choices = new Set(q.choices.map(choice => choice.id));
        if (choices.size !== q.choices.length || !choices.has(q.correctId)) throw new Error('Invalid journey choices');
        questions.add(q.id);
      }
    }
    this._questionById = new Map(this.data.flatMap(stop => stop.questions.map(q => [q.id, q])));
  }

  _fresh() {
    return { version: 1, active: false, started: false, stopIndex: 0, stage: 'visit', questionIndex: 0,
      completedStopIds: [], collectedIds: [], answeredIds: [], visitedIds: [], readIds: [],
      lastAnswer: null, seconds: 0, completed: false };
  }

  getState() { return clone(this._state); }
  getCurrentStop() { return this.data[this._state.stopIndex] ?? null; }
  getCurrentQuestion() { return this.getCurrentStop()?.questions[this._state.questionIndex] ?? null; }
  get canSave() { return Boolean(this.storage) && this.storageStatus !== 'blocked-version'; }

  subscribe(listener) {
    if (typeof listener !== 'function') throw new TypeError('Listener must be a function');
    this.listeners.add(listener);
    listener(this.getState(), { type: 'snapshot' });
    return () => this.listeners.delete(listener);
  }

  _result(ok, event = null, reason = null) {
    return { ok, ...(event ? { event } : {}), ...(reason ? { reason } : {}), state: this.getState() };
  }

  _changed(type, detail = {}, { save = true } = {}) {
    if (save) this._save();
    const event = { type, stopId: this.getCurrentStop()?.id ?? null, ...detail };
    for (const listener of this.listeners) {
      // A view's rendering error must not invalidate already-recorded progress.
      try { listener(this.getState(), event); }
      catch (error) { this.lastListenerError = error; }
    }
    return this._result(true, event);
  }

  _guard(stage, stopId) {
    if (!this._state.active) return 'paused';
    if (this._state.completed) return 'completed';
    if (stopId !== undefined && stopId !== this.getCurrentStop().id) return 'stale-stop';
    if (stage && this._state.stage !== stage) return 'wrong-stage';
    return null;
  }

  start() {
    if (this._state.completed) return this._result(false, null, 'completed');
    if (this._state.active) return this._result(false, null, 'already-active');
    const wasStarted = this._state.started;
    this._state.started = true;
    this._state.active = true;
    return this._changed(wasStarted ? 'resumed' : 'started');
  }

  pause() {
    if (!this._state.active) return this._result(false, null, 'already-paused');
    this._state.active = false;
    return this._changed('paused');
  }

  resume() {
    if (!this._state.started) return this._result(false, null, 'not-started');
    return this.start();
  }

  visit(zoneId) {
    const reason = this._guard('visit');
    if (reason) return this._result(false, null, reason);
    const stop = this.getCurrentStop();
    if (!stop.zoneIds.includes(zoneId)) return this._result(false, null, 'wrong-zone');
    this._state.visitedIds.push(stop.id);
    this._state.stage = 'collect';
    return this._changed('visited');
  }

  collect(stopId = this.getCurrentStop().id) {
    const reason = this._guard('collect', stopId);
    if (reason) return this._result(false, null, reason);
    if (!this._state.visitedIds.includes(stopId)) return this._result(false, null, 'not-visited');
    if (this._state.collectedIds.includes(stopId)) return this._result(false, null, 'already-collected');
    this._state.collectedIds.push(stopId);
    this._state.stage = 'read';
    return this._changed('collected');
  }

  beginQuestions(stopId = this.getCurrentStop().id) {
    const reason = this._guard('read', stopId);
    if (reason) return this._result(false, null, reason);
    if (!this._state.readIds.includes(stopId)) this._state.readIds.push(stopId);
    this._state.stage = 'question';
    this._state.questionIndex = 0;
    this._state.lastAnswer = null;
    return this._changed('questions-started');
  }

  _questionGuard(questionId) {
    const reason = this._guard('question');
    if (reason) return reason;
    if (questionId !== this.getCurrentQuestion().id) return 'stale-question';
    if (this._records[questionId]) return 'already-answered';
    return null;
  }

  answer(questionId, choiceId) {
    const reason = this._questionGuard(questionId);
    if (reason) return this._result(false, null, reason);
    const q = this.getCurrentQuestion();
    if (!q.choices.some(choice => choice.id === choiceId)) return this._result(false, null, 'unknown-choice');
    if (this._state.lastAnswer?.questionId === questionId && this._state.lastAnswer.choiceId === choiceId) return this._result(false, null, 'duplicate-answer');
    if (choiceId !== q.correctId) {
      this._state.lastAnswer = { questionId, correct: false, choiceId, explanation: q.hint, revealed: false, skipped: false };
      return this._changed('answer-retry', { questionId });
    }
    return this._resolve(q, 'correct');
  }

  showHint(questionId = this.getCurrentQuestion().id) {
    const reason = this._questionGuard(questionId);
    if (reason) return this._result(false, null, reason);
    return this._changed('hint', { questionId, hint: this.getCurrentQuestion().hint }, { save: false });
  }

  showAnswer(questionId = this.getCurrentQuestion().id) {
    const reason = this._questionGuard(questionId);
    if (reason) return this._result(false, null, reason);
    return this._resolve(this.getCurrentQuestion(), 'revealed');
  }

  skipQuestion(questionId = this.getCurrentQuestion().id) {
    const reason = this._questionGuard(questionId);
    if (reason) return this._result(false, null, reason);
    return this._resolve(this.getCurrentQuestion(), 'skipped');
  }

  _resolve(q, status) {
    this._records[q.id] = { status, choiceId: q.correctId };
    if (!this._state.answeredIds.includes(q.id)) this._state.answeredIds.push(q.id);
    this._state.lastAnswer = this._answerDisplay(q, this._records[q.id]);
    this._state.stage = 'answer';
    return this._changed(status === 'correct' ? 'answered' : status === 'revealed' ? 'answer-revealed' : 'question-skipped', { questionId: q.id });
  }

  _answerDisplay(q, record) {
    return { questionId: q.id, correct: record.status === 'correct' ? true : null,
      choiceId: q.correctId, explanation: q.explanation,
      revealed: record.status === 'revealed', skipped: record.status === 'skipped' };
  }

  continueAfterAnswer(questionId = this.getCurrentQuestion().id) {
    const reason = this._guard('answer');
    if (reason) return this._result(false, null, reason);
    if (questionId !== this.getCurrentQuestion().id) return this._result(false, null, 'stale-question');
    if (!this._records[questionId]) return this._result(false, null, 'unresolved-question');
    this._state.lastAnswer = null;
    if (this._state.questionIndex + 1 < this.getCurrentStop().questions.length) {
      this._state.questionIndex++;
      this._state.stage = 'question';
      return this._changed('next-question');
    }
    this._state.stage = 'stopComplete';
    return this._changed('stop-ready');
  }

  nextStop(stopId = this.getCurrentStop().id) {
    const reason = this._guard('stopComplete', stopId);
    if (reason) return this._result(false, null, reason);
    if (!this.getCurrentStop().questions.every(q => this._records[q.id])) return this._result(false, null, 'unresolved-question');
    if (!this._state.completedStopIds.includes(stopId)) this._state.completedStopIds.push(stopId);
    this._state.lastAnswer = null;
    if (this._state.stopIndex === this.data.length - 1) {
      this._state.completed = true;
      this._state.active = false;
      this._state.stage = 'completed';
      return this._changed('completed');
    }
    this._state.stopIndex++;
    this._state.questionIndex = 0;
    this._state.stage = 'visit';
    return this._changed('next-stop', { previousStopId: stopId });
  }

  // Optional bookkeeping only. Long gaps, hidden tabs and pauses cannot advance
  // the journey. No progress condition depends on this number.
  tick(dt) {
    if (!this._state.active || !Number.isFinite(dt) || dt <= 0) return;
    const delta = Math.min(dt, 5);
    this._state.seconds = Math.min(MAX_SECONDS, this._state.seconds + delta);
    this._unsavedSeconds += delta;
    if (this._unsavedSeconds >= 30) this._save();
  }

  serialize() {
    return JSON.stringify({ ...this._state, journeyId: JOURNEY_INFO.id, records: this._records });
  }

  exportProgress() { return this.serialize(); }
  flush() { return this._save(); }

  _save() {
    if (!this.canSave) return false;
    try {
      this.storage.setItem(this.storageKey, this.serialize());
      this.storageStatus = 'ready'; this.saveError = null; this._unsavedSeconds = 0;
      return true;
    } catch (error) {
      this.storageStatus = 'unavailable'; this.saveError = error;
      return false;
    }
  }

  _load() {
    if (!this.storage) return;
    let raw;
    try { raw = this.storage.getItem(this.storageKey); }
    catch (error) { this.storageStatus = 'unavailable'; this.saveError = error; return; }
    if (!raw) return;
    try { this._normalise(JSON.parse(raw)); }
    catch (error) {
      this._state = this._fresh(); this._records = Object.create(null);
      this.saveError = error;
      this.storageStatus = error.code === 'future-version' ? 'blocked-version' : 'corrupt';
    }
  }

  restore(serialized) {
    try {
      this._normalise(typeof serialized === 'string' ? JSON.parse(serialized) : serialized);
      this._state.active = false;
      this._unsavedSeconds = 0;
      return this._changed('restored');
    } catch {
      return this._result(false, null, 'invalid-progress');
    }
  }

  _normalise(saved) {
    if (!isObject(saved)) throw new Error('Invalid saved journey');
    if (Number.isFinite(saved.version) && saved.version > 1) {
      const error = new Error('This saved journey uses a newer version'); error.code = 'future-version'; throw error;
    }
    if (saved.journeyId !== undefined && saved.journeyId !== JOURNEY_INFO.id) throw new Error('Different saved journey');
    const legacy = saved.version === 0;
    if (saved.version !== 1 && !legacy) throw new Error('Unknown saved journey format');
    const state = this._fresh(), records = Object.create(null);
    const complete = stringSet(saved.completedStopIds ?? (legacy ? saved.completedStops : null));
    if (legacy && !Array.isArray(saved.completedStopIds) && !Array.isArray(saved.completedStops)) {
      for (let i = 0; i < clampIndex(saved.stopIndex, this.data.length); i++) complete.add(this.data[i].id);
    }
    const visited = stringSet(saved.visitedIds), collected = stringSet(saved.collectedIds), read = stringSet(saved.readIds);
    const oldAnswered = stringSet(saved.answeredIds);
    const savedRecords = isObject(saved.records) ? saved.records : {};
    let index = 0;
    // Accept only a completed prefix; unknown IDs or gaps cannot skip stops.
    while (index < this.data.length && complete.has(this.data[index].id)) {
      const stop = this.data[index];
      state.completedStopIds.push(stop.id); state.visitedIds.push(stop.id);
      state.collectedIds.push(stop.id); state.readIds.push(stop.id);
      for (const q of stop.questions) {
        const r = savedRecords[q.id];
        records[q.id] = isObject(r) && RESOLVED.has(r.status) && r.choiceId === q.correctId ? { status: r.status, choiceId: q.correctId } : { status: 'skipped', choiceId: q.correctId };
        state.answeredIds.push(q.id);
      }
      index++;
    }
    state.stopIndex = Math.min(index, this.data.length - 1);
    state.seconds = Math.min(MAX_SECONDS, Math.max(0, finite(saved.seconds)));
    state.started = saved.started === true || index > 0;
    if (index === this.data.length) {
      state.started = true; state.completed = true; state.stage = 'completed';
      state.questionIndex = this.data[index - 1].questions.length - 1;
      this._state = state; this._records = records; return;
    }
    const stop = this.data[index];
    const requestedStage = STAGES.has(saved.stage) ? saved.stage : 'visit';
    if (legacy && index === clampIndex(saved.stopIndex, this.data.length)) {
      if (requestedStage !== 'visit') visited.add(stop.id);
      if (['read', 'question', 'answer', 'stopComplete'].includes(requestedStage)) collected.add(stop.id);
      if (['question', 'answer', 'stopComplete'].includes(requestedStage)) read.add(stop.id);
    }
    if (visited.has(stop.id)) {
      state.started = true; state.visitedIds.push(stop.id); state.stage = 'collect';
      if (collected.has(stop.id)) {
        state.collectedIds.push(stop.id); state.stage = 'read';
        if (read.has(stop.id)) {
          state.readIds.push(stop.id); state.stage = 'question';
          let resolvedCount = 0;
          for (const q of stop.questions) {
            const r = savedRecords[q.id];
            let valid = isObject(r) && RESOLVED.has(r.status) && r.choiceId === q.correctId;
            if (!valid && legacy && oldAnswered.has(q.id)) { records[q.id] = { status: 'skipped', choiceId: q.correctId }; valid = true; }
            else if (valid) records[q.id] = { status: r.status, choiceId: q.correctId };
            if (!valid) break;
            state.answeredIds.push(q.id); resolvedCount++;
          }
          state.questionIndex = Math.min(resolvedCount, stop.questions.length - 1);
          state.stage = resolvedCount === stop.questions.length ? 'stopComplete' : 'question';
          const requestedQuestion = clampIndex(saved.questionIndex, stop.questions.length);
          if (requestedStage === 'answer' && resolvedCount > 0 && requestedQuestion === resolvedCount - 1) {
            state.questionIndex = requestedQuestion; state.stage = 'answer';
            state.lastAnswer = this._answerDisplay(stop.questions[requestedQuestion], records[stop.questions[requestedQuestion].id]);
          }
        }
      }
    }
    // Loaded progress always pauses until the player explicitly resumes.
    this._state = state; this._records = records;
  }

  reset({ start = false } = {}) {
    this._state = this._fresh(); this._records = Object.create(null); this._unsavedSeconds = 0;
    if (this.storageStatus === 'blocked-version') this.storageStatus = this.storage ? 'ready' : 'unavailable';
    if (start) { this._state.started = true; this._state.active = true; }
    return this._changed('reset');
  }
}
