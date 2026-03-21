import mongoose from 'mongoose';
import { mockJournalEntries, mockSavedTrades, mockUsers } from '../data/mockData.js';
import { JournalEntry } from '../models/JournalEntry.js';
import { Trade } from '../models/Trade.js';
import { User } from '../models/User.js';

const fallbackStore = {
  users: [...mockUsers],
  trades: [...mockSavedTrades],
  journals: [...mockJournalEntries],
};

function usingDatabase() {
  return mongoose.connection.readyState === 1;
}

export async function listUsers() {
  return usingDatabase() ? User.find().lean() : fallbackStore.users;
}

export async function createUser(payload) {
  if (usingDatabase()) {
    return User.create(payload);
  }

  const newUser = { id: `user-${Date.now()}`, ...payload };
  fallbackStore.users.push(newUser);
  return newUser;
}

export async function listTrades() {
  return usingDatabase() ? Trade.find().sort({ createdAt: -1 }).lean() : fallbackStore.trades;
}

export async function createTrade(payload) {
  if (usingDatabase()) {
    return Trade.create(payload);
  }

  const newTrade = { id: `trade-${Date.now()}`, ...payload };
  fallbackStore.trades.unshift(newTrade);
  return newTrade;
}

export async function listJournalEntries() {
  return usingDatabase() ? JournalEntry.find().sort({ createdAt: -1 }).lean() : fallbackStore.journals;
}

export async function createJournalEntry(payload) {
  if (usingDatabase()) {
    return JournalEntry.create(payload);
  }

  const newEntry = { id: `journal-${Date.now()}`, createdAt: new Date().toISOString(), ...payload };
  fallbackStore.journals.unshift(newEntry);
  return newEntry;
}
